module.exports = (asset) => {
  const { httpServerLocation } = asset;
  if (httpServerLocation.includes('?export_path=') && httpServerLocation.includes('/node_modules/@expo/vector-icons/')) {
    // Static hosts may redirect URLs containing "@", which breaks font loading.
    return { ...asset, httpServerLocation: httpServerLocation.replace('/node_modules/@expo/vector-icons/', '/eventhub-icons/') };
  }
  return asset;
};
