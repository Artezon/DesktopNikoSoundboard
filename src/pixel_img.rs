use std::collections::HashMap;
use std::sync::{Arc, LazyLock, Mutex};

use gpui::{
    App, Bounds, Element, ElementId, GlobalElementId, Hitbox, InspectorElementId,
    InteractiveElement, Interactivity, LayoutId, Length, ObjectFit, Pixels, RenderImage,
    StyleRefinement, Styled, Window, px,
};
use image::{Frame, RgbaImage, imageops::FilterType};

type CacheKey = (usize, u32, u32);

static RESIZE_CACHE: LazyLock<Mutex<HashMap<CacheKey, Arc<RenderImage>>>> =
    LazyLock::new(|| Mutex::new(HashMap::new()));

/// Nearest-neighbor resample `image` to `width` x `height`, reusing a cached
/// result for the same source and target size when possible.
fn resized_image(image: &Arc<RenderImage>, width: u32, height: u32) -> Option<Arc<RenderImage>> {
    let key = (Arc::as_ptr(image) as usize, width, height);
    if let Some(cached) = RESIZE_CACHE.lock().unwrap().get(&key) {
        return Some(cached.clone());
    }

    let native = image.size(0);
    let buffer = RgbaImage::from_raw(
        u32::from(native.width),
        u32::from(native.height),
        image.as_bytes(0)?.to_vec(),
    )?;
    let resized = image::imageops::resize(&buffer, width, height, FilterType::Nearest);
    let result = Arc::new(RenderImage::new([Frame::new(resized)]));

    RESIZE_CACHE.lock().unwrap().insert(key, result.clone());
    Some(result)
}

/// A pixel-art image element: use it like `img()`, but it stays crisp when
/// scaled instead of going blurry.
pub struct PixelImg {
    interactivity: Interactivity,
    source: Arc<RenderImage>,
}

/// Create a pixel-art image element from an already-decoded render image.
pub fn pixel_img(source: Arc<RenderImage>) -> PixelImg {
    PixelImg {
        interactivity: Interactivity::new(),
        source,
    }
}

impl Styled for PixelImg {
    fn style(&mut self) -> &mut StyleRefinement {
        &mut self.interactivity.base_style
    }
}

impl InteractiveElement for PixelImg {
    fn interactivity(&mut self) -> &mut Interactivity {
        &mut self.interactivity
    }
}

/// State handed from `prepaint` to `paint`: the hitbox, plus the
/// already nearest-neighbor-scaled bitmap ready to hand to the GPU.
pub struct PixelImgPrepaintState {
    hitbox: Option<Hitbox>,
    resized: Option<(Bounds<Pixels>, Arc<RenderImage>)>,
}

impl Element for PixelImg {
    type RequestLayoutState = ();
    type PrepaintState = PixelImgPrepaintState;

    fn id(&self) -> Option<ElementId> {
        self.interactivity.element_id.clone()
    }

    fn source_location(&self) -> Option<&'static core::panic::Location<'static>> {
        self.interactivity.source_location()
    }

    fn request_layout(
        &mut self,
        global_id: Option<&GlobalElementId>,
        inspector_id: Option<&InspectorElementId>,
        window: &mut Window,
        cx: &mut App,
    ) -> (LayoutId, Self::RequestLayoutState) {
        let source = self.source.clone();
        let layout_id = self.interactivity.request_layout(
            global_id,
            inspector_id,
            window,
            cx,
            |mut style, window, cx| {
                if source.frame_count() > 0 {
                    let size = source.size(0);
                    let (w, h) = (u32::from(size.width) as f32, u32::from(size.height) as f32);
                    if h > 0.0 {
                        style.aspect_ratio = Some(w / h);
                    }
                    if let Length::Auto = style.size.width {
                        style.size.width = Length::Definite(px(w).into());
                    }
                    if let Length::Auto = style.size.height {
                        style.size.height = Length::Definite(px(h).into());
                    }
                }
                window.request_layout(style, None, cx)
            },
        );
        (layout_id, ())
    }

    fn prepaint(
        &mut self,
        global_id: Option<&GlobalElementId>,
        inspector_id: Option<&InspectorElementId>,
        bounds: Bounds<Pixels>,
        _request_layout: &mut Self::RequestLayoutState,
        window: &mut Window,
        cx: &mut App,
    ) -> Self::PrepaintState {
        let hitbox = self.interactivity.prepaint(
            global_id,
            inspector_id,
            bounds,
            bounds.size,
            window,
            cx,
            |_style, _origin, hitbox, _window, _cx| hitbox,
        );

        let resized = match self.source.frame_count() {
            0 => None,
            _ => {
                let paint_bounds = ObjectFit::Contain.get_bounds(bounds, self.source.size(0));

                // Target size in *device* pixels, so it stays crisp on HiDPI too.
                let scale = window.scale_factor();
                let target_w = (u32::from(paint_bounds.size.width) as f32 * scale)
                    .round()
                    .max(1.0) as u32;
                let target_h = (u32::from(paint_bounds.size.height) as f32 * scale)
                    .round()
                    .max(1.0) as u32;

                resized_image(&self.source, target_w, target_h).map(|image| (paint_bounds, image))
            }
        };

        PixelImgPrepaintState { hitbox, resized }
    }

    fn paint(
        &mut self,
        global_id: Option<&GlobalElementId>,
        inspector_id: Option<&InspectorElementId>,
        bounds: Bounds<Pixels>,
        _request_layout: &mut Self::RequestLayoutState,
        prepaint: &mut Self::PrepaintState,
        window: &mut Window,
        cx: &mut App,
    ) {
        let resized = prepaint.resized.take();
        self.interactivity.paint(
            global_id,
            inspector_id,
            bounds,
            prepaint.hitbox.as_ref(),
            window,
            cx,
            |style, window, _cx| {
                if let Some((image_bounds, data)) = resized {
                    let corner_radii = style
                        .corner_radii
                        .to_pixels(window.rem_size())
                        .clamp_radii_for_quad_size(image_bounds.size);
                    let _ = window.paint_image(bounds, image_bounds, corner_radii, data, 0, false);
                }
            },
        )
    }
}
