export const getLocation = () => {
  return new Promise((resolve, reject) => {
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        resolve({
          lat: pos.coords.latitude,
          lon: pos.coords.longitude,
        });
      },
      (err) => reject(err),
    );
  });
};

export const addFavourite = (searchData) => {
  if (!searchData) return;

  const stored = JSON.parse(localStorage.getItem("favourites")) || [];

  const exists = stored.find((c) => c.name === searchData.name);
  if (exists) return;

  const updated = [...stored, searchData];

  localStorage.setItem("favourites", JSON.stringify(updated));

  // trigger update
  window.dispatchEvent(new Event("favourites-updated"));
};
