/* eslint-disable react/prop-types */
const Filters = ({ data, filters, setFilters }) => {
  const handleChange = (e) => {
    const changes = { [e.target.name]: e.target.value };
    // A model belongs to one make, so it cannot outlive a make change
    if (e.target.name === "make") changes.name = "";

    setFilters({ ...filters, ...changes });
    Object.entries(changes).forEach(([name, value]) => localStorage.setItem(name, value));
  };

  const uniqueBrands = [...new Set(data.map((car) => car.Make))].sort();

  // Model families of the selected make, with the number of cars in each
  const modelCounts = {};
  data.forEach((car) => {
    if (car.Make === filters.make) modelCounts[car.ModelFamily] = (modelCounts[car.ModelFamily] || 0) + 1;
  });
  const models = Object.keys(modelCounts).sort((a, b) => a.localeCompare(b, "fr", { numeric: true }));

  return (
    <div className="w-full max-w-6xl mt-4 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4 bg-white p-4 rounded-lg shadow-md">
      {[    
        { label: "Marque", name: "make", options: uniqueBrands, default: "Toutes les marques" },
        {
          label: "Modèle",
          name: "name",
          options: models,
          counts: modelCounts,
          disabled: !filters.make,
          default: filters.make ? "Tous les modèles" : "Choisissez d'abord une marque",
        },
        { label: "Année", name: "year", options: [...new Set(data.map((car) => car.Year))].sort((a, b) => a - b), default: "Toutes les années" },
        { label: "Couleur Extérieure", name: "exteriorColor", options: [...new Set(data.map((car) => car.Ext_Color_Generic))].filter(Boolean).sort(), default: "Toutes les couleurs" },
        { label: "Couleur Intérieure", name: "interiorColor", options: [...new Set(data.map((car) => car.Int_Color_Generic))].filter(Boolean).sort(), default: "Toutes les couleurs" },
        { label: "Type de Carburant", name: "fuelType", options: [...new Set(data.map((car) => car.Fuel_Type))].sort(), default: "Tous types de carburant" },
      ].map(({ label, name, options, counts, disabled, default: defaultOption }) => (
        <div key={name}>
          <label htmlFor={`filter-${name}`} className="font-semibold">{label}:</label>
          <select
            id={`filter-${name}`}
            name={name}
            value={filters[name]}
            onChange={handleChange}
            disabled={disabled}
            className="w-full px-3 py-2 rounded-lg border border-gray-300 shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:bg-gray-100 disabled:text-gray-500 disabled:cursor-not-allowed"
          >
            <option value="">{defaultOption}</option>
            {options.map((option, index) => (
              <option key={index || option} value={option}>
                {counts ? `${option} (${counts[option]})` : option}
              </option>
            ))}
          </select>
        </div>
      ))}
      <div>
        <label htmlFor="filter-miles" className="font-semibold">Millage (miles):</label>
        <input
          id="filter-miles"
          type="text"
          name="miles"
          placeholder="Enter mileage"
          value={filters.miles}
          onChange={handleChange}
          className="w-full px-3 py-2 rounded-lg border border-gray-300 shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
        />
      </div>
      <div>
        <label htmlFor="filter-vin" className="font-semibold">VIN:</label>
        <input
          id="filter-vin"
          type="text"
          name="vin"
          placeholder="Enter VIN"
          value={filters.vin}
          onChange={handleChange}
          className="w-full px-3 py-2 rounded-lg border border-gray-300 shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
        />
      </div>
      <div>
        <label htmlFor="filter-minPrice" className="font-semibold">Prix Minimum:</label>
        <input
          id="filter-minPrice"
          type="text"
          name="minPrice"
          placeholder="Prix Minimum"
          value={filters.minPrice}
          onChange={handleChange}
          className="w-full px-3 py-2 rounded-lg border border-gray-300 shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
        />
      </div>
      <div>
        <label htmlFor="filter-maxPrice" className="font-semibold">Prix Maximum:</label>
        <input
          id="filter-maxPrice"
          type="text"
          name="maxPrice"
          placeholder="Prix Maximum"
          value={filters.maxPrice}
          onChange={handleChange}
          className="w-full px-3 py-2 rounded-lg border border-gray-300 shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
        />
      </div>
    </div>
  );
};

export default Filters;
