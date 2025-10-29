/* eslint-disable */
export const getImageSrc = (ticker) => {
  const imageExtensions = ['svg', 'png', 'webp', 'jpg'];

  for (const ext of imageExtensions) {
    const imageSrc = `/assets/icons/tickers/${ticker}.${ext}`;
    const img = new Image();
    img.src = imageSrc;

    // If the image exists (is already loaded or can be loaded), return its path
    if (img.complete || img.width > 0) {
      return imageSrc;
    }
  }
  // Return a default image if no specific icon is found
  return `/assets/icons/tickers/default.svg`;
};