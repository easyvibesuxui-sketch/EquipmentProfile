import { useId, useRef } from 'react';
import { Button, IconButton } from '@syn/design-system';
import { imageOf, type PickedImage } from './model';

/**
 * One group of pictures (Profile photo, Equipment images, …): its name and hint, Upload, the count, and the
 * pictures with a bin each. `single` keeps one picture (the profile photo): a new upload replaces it.
 */
export function ImageUpload({ title, hint, images, onChange, single, headingLevel = 3 }: {
  title: string; hint: string; images: PickedImage[]; onChange: (images: PickedImage[]) => void; single?: boolean;
  headingLevel?: 3 | 4;
}) {
  const input = useRef<HTMLInputElement>(null);
  const id = useId();
  const Heading = headingLevel === 3 ? 'h3' : 'h4';
  const add = (files: FileList | null) => {
    const picked = Array.from(files ?? []).filter((f) => f.type.startsWith('image/')).map(imageOf);
    if (!picked.length) return;
    onChange(single ? picked.slice(0, 1) : [...images, ...picked]);
  };
  return (
    <section className="ae-images" aria-labelledby={`${id}-t`}>
      <Heading className="ae-images__title" id={`${id}-t`}>{title}</Heading>
      <p className="ae-images__hint">{hint}</p>
      <input
        ref={input} type="file" accept="image/*" multiple={!single} className="ae-visually-hidden" tabIndex={-1}
        aria-hidden onChange={(e) => { add(e.currentTarget.files); e.currentTarget.value = ''; }}
      />
      <Button variant="secondary" size="sm" iconEnd="cloud-upload" className="ae-upload" aria-describedby={`${id}-t`} onClick={() => input.current?.click()}>
        {single && images.length ? 'Replace' : 'Upload'}
      </Button>
      {!single && <p className="ae-images__count">{images.length} image{images.length === 1 ? '' : 's'}</p>}
      {images.length > 0 && (
        <ul className="ae-images__grid">
          {images.map((img, i) => (
            <li key={img.id} className="ae-images__tile">
              <img src={img.url} alt={`${title} ${i + 1}: ${img.name}`} />
              <IconButton
                icon="trash-bin" size="xs" label={`Remove ${img.name}`} tooltipPlacement="bottom" className="ae-images__remove ep-tip-end"
                onClick={() => { URL.revokeObjectURL(img.url); onChange(images.filter((x) => x.id !== img.id)); }}
              />
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
