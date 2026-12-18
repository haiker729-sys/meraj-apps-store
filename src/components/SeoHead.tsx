import { useEffect } from 'react';
import { applySeoMetadata, type SeoConfig } from '../utils/seo';

export function SeoHead(props: SeoConfig) {
  const { title, description, image, path, type, noIndex, jsonLd } = props;

  useEffect(() => {
    return applySeoMetadata({
      title,
      description,
      image,
      path,
      type,
      noIndex,
      jsonLd,
    });
  }, [title, description, image, path, type, noIndex, jsonLd]);

  return null;
}
