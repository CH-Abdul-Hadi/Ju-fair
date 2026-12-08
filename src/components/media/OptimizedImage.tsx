import {
  useEffect,
  useId,
  useRef,
  useState,
  type ImgHTMLAttributes,
  type SourceHTMLAttributes,
  type Ref,
} from "react";
import { imageManifest } from "@/lib/content/image-manifest";

type Props = ImgHTMLAttributes<HTMLImageElement> & {
  src: string;
  sources?: SourceHTMLAttributes<HTMLSourceElement>[];
  deferUntilVisible?: boolean;
};

let visibilityObserver: IntersectionObserver | undefined;
const visibilityCallbacks = new WeakMap<Element, () => void>();

// The current encoder's WebP files are smaller at every matching width. Keep
// art-directed crops ahead of the default image while preferring their WebP.
function preferredSources(sources: SourceHTMLAttributes<HTMLSourceElement>[]) {
  const ordered = [...sources];
  for (let index = 0; index < ordered.length - 1; index++) {
    const first = ordered[index];
    const next = ordered[index + 1];
    if (
      first.type === "image/avif" &&
      next.type === "image/webp" &&
      first.media === next.media &&
      first.sizes === next.sizes
    ) {
      [ordered[index], ordered[index + 1]] = [next, first];
      index++;
    }
  }
  return ordered;
}

export function OptimizedImage({ deferUntilVisible, ...props }: Props) {
  return deferUntilVisible ? <DeferredImage {...props} /> : <PictureImage {...props} />;
}

function DeferredImage(props: Props) {
  const [visible, setVisible] = useState(false);
  const imageRef = useRef<HTMLImageElement>(null);
  const id = useId();
  useEffect(() => {
    const element = imageRef.current;
    if (visible || !element) return;
    if (!("IntersectionObserver" in window)) {
      setVisible(true);
      return;
    }
    visibilityObserver ??= new IntersectionObserver(
      (entries) => {
        for (const entry of entries)
          if (entry.isIntersecting) visibilityCallbacks.get(entry.target)?.();
      },
      { rootMargin: "200px 0px" },
    );
    visibilityCallbacks.set(element, () => setVisible(true));
    visibilityObserver.observe(element);
    return () => {
      visibilityObserver?.unobserve(element);
      visibilityCallbacks.delete(element);
    };
  }, [visible]);
  return (
    <>
      <PictureImage {...props} visible={visible} imageRef={imageRef} placeholderId={id} />
      <noscript
        data-deferred-fallback={id}
        dangerouslySetInnerHTML={{
          __html: `<style>img[data-deferred-image="${id}"]{display:none!important}noscript[data-deferred-fallback="${id}"]{display:contents}</style>${fallbackPicture(props)}`,
        }}
      />
    </>
  );
}

// Raw noscript HTML stays inert when scripting is enabled, including during
// hydration. Its scoped rules replace the reserved blank img only without JS.
function fallbackPicture({
  src,
  sizes = "100vw",
  width,
  height,
  sources = [],
  loading = "lazy",
  decoding = "async",
  ...props
}: Props) {
  const image = imageManifest[src as keyof typeof imageManifest];
  const attributes = (values: Record<string, unknown>) =>
    Object.entries(values)
      .filter(([, value]) => value != null && value !== false)
      .map(
        ([key, value]) =>
          ` ${key}="${String(value).replace(/[&"<>]/g, (char) => ({ "&": "&amp;", '"': "&quot;", "<": "&lt;", ">": "&gt;" })[char]!)}"`,
      )
      .join("");
  const source = (entry: SourceHTMLAttributes<HTMLSourceElement>) =>
    `<source${attributes({ type: entry.type, srcset: entry.srcSet, sizes: entry.sizes, media: entry.media })}>`;
  const style =
    props.style &&
    Object.entries(props.style)
      .map(
        ([key, value]) =>
          `${key.replace(/[A-Z]/g, (char) => `-${char.toLowerCase()}`)}:${typeof value === "number" && value !== 0 && !/^(opacity|zIndex|order|fontWeight|lineHeight|flex|flexGrow|flexShrink|scale|aspectRatio)$/.test(key) ? `${value}px` : value}`,
      )
      .join(";");
  return `<picture style="display:contents">${preferredSources(sources).map(source).join("")}${image?.webp ? source({ type: "image/webp", srcSet: image.webp, sizes }) : ""}${image?.avif ? source({ type: "image/avif", srcSet: image.avif, sizes }) : ""}<img${attributes({ src: image?.src ?? src, srcset: image?.webp || props.srcSet, sizes, width: width ?? image?.width, height: height ?? image?.height, alt: props.alt, class: props.className, style, loading, decoding, role: props.role, title: props.title, "aria-hidden": props["aria-hidden"] })}></picture>`;
}

/** Keep image layout and accessibility on the img; picture only selects bytes. */
function PictureImage({
  src,
  sizes = "100vw",
  width,
  height,
  loading = "lazy",
  decoding = "async",
  sources = [],
  fetchPriority = loading === "lazy" ? "low" : undefined,
  visible = true,
  imageRef,
  placeholderId,
  ...props
}: Props & { visible?: boolean; imageRef?: Ref<HTMLImageElement>; placeholderId?: string }) {
  const image = imageManifest[src as keyof typeof imageManifest];
  if (!image)
    return (
      <img
        src={visible ? src : undefined}
        ref={imageRef}
        data-deferred-image={placeholderId}
        sizes={sizes}
        width={width}
        height={height}
        loading={loading}
        decoding={decoding}
        fetchPriority={fetchPriority}
        {...props}
      />
    );
  return (
    <picture style={{ display: "contents" }}>
      {visible &&
        preferredSources(sources).map((source, index) => <source key={index} {...source} />)}
      {visible && image.webp && <source type="image/webp" srcSet={image.webp} sizes={sizes} />}
      {visible && image.avif && <source type="image/avif" srcSet={image.avif} sizes={sizes} />}
      <img
        src={visible ? image.src : undefined}
        srcSet={visible ? image.webp || undefined : undefined}
        ref={imageRef}
        data-deferred-image={placeholderId}
        sizes={sizes}
        width={width ?? image.width}
        height={height ?? image.height}
        loading={loading}
        decoding={decoding}
        fetchPriority={fetchPriority}
        {...props}
      />
    </picture>
  );
}
