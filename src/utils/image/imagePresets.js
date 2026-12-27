const imagePresets = {
  avatar: {
    maxWidthOrHeight: 512,
    maxSizeMB: 0.2,
    initialQuality: 0.8,
  },

  // Stay galleries are displayed at larger sizes, so retain enough detail
  // while lowering the upload ceiling for newly uploaded images.
  stay: {
    maxWidthOrHeight: 1600,
    maxSizeMB: 0.35,
    initialQuality: 0.78,
  },

  // City cards are compact on the home page; 960px is sufficient for
  // high-density screens without storing unnecessarily large source files.
  city: {
    maxWidthOrHeight: 960,
    maxSizeMB: 0.18,
    initialQuality: 0.76,
  },

  articleCover: {
    maxWidthOrHeight: 1600,
    maxSizeMB: 0.35,
    initialQuality: 0.76,
  },

  articleInline: {
    maxWidthOrHeight: 1280,
    maxSizeMB: 0.22,
    initialQuality: 0.7,
  },
};

export default imagePresets;
