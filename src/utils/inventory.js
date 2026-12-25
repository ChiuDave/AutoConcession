import inventoryUrl from "../data/inventory.json?url";

let inventoryPromise;

// The car list is a static file served with the site, downloaded once per visit.
export const loadInventory = () => {
  inventoryPromise ??= fetch(inventoryUrl)
    .then((response) => {
      if (!response.ok) throw new Error("Failed to load the vehicle list");
      return response.json();
    })
    .catch((error) => {
      inventoryPromise = undefined; // allow a retry
      throw error;
    });
  return inventoryPromise;
};
