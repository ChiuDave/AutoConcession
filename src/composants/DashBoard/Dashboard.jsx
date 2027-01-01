import { useState, useEffect } from "react";
import Navbar from "../Navbar/Navbar";
import Footer from "../Footer/Footer";
import Filters from "./Filters/Filters";
import CarCard from "./CarCard/CarCard";
import { loadInventory } from "../../utils/inventory";

const STEPS = [24, 72]; // how many cars the visitor can add at a time

const Dashboard = () => {
  const [filteredCars, setFilteredCars] = useState([]);
  const [visibleCount, setVisibleCount] = useState(STEPS[0]);
  const [filters, setFilters] = useState({
    vin: "",
    name: "",
    make: "",
    year: "",
    miles: "",
    exteriorColor: "",
    interiorColor: "",
    fuelType: "",
    minPrice: "",
    maxPrice: "",
  });

  const [data, setData] = useState([]);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const result = await loadInventory();
        setData(result);
        setFilteredCars(result);
      } catch (error) {
        console.log(error.message);
      }
    };

    fetchData();
  }, []);

  useEffect(() => {
    let filtered = data;

    if (filters.vin) filtered = filtered.filter((car) => car.VIN === filters.vin);
    if (filters.name) filtered = filtered.filter((car) => car.ModelFamily === filters.name);
    if (filters.make) filtered = filtered.filter((car) => car.Make === filters.make);
    if (filters.year) filtered = filtered.filter((car) => car.Year === parseInt(filters.year));
    if (filters.miles) filtered = [...filtered].sort((a, b) => Math.abs(a.Miles - filters.miles) - Math.abs(b.Miles - filters.miles));

    
    if (filters.exteriorColor) 
      filtered = filtered.filter((car) => (car.Ext_Color_Generic || "").toLowerCase().includes(filters.exteriorColor.toLowerCase()));

    if (filters.interiorColor) 
      filtered = filtered.filter((car) => (car.Int_Color_Generic || "").toLowerCase().includes(filters.interiorColor.toLowerCase()));

    if (filters.fuelType) 
      filtered = filtered.filter((car) => car.Fuel_Type.toLowerCase().includes(filters.fuelType.toLowerCase()));

    const min = filters.minPrice ? parseFloat(filters.minPrice) : 0;
    const max = filters.maxPrice ? parseFloat(filters.maxPrice) : Infinity;
    filtered = filtered.filter((car) => {
      let price = typeof car.SellingPrice === "number" ? car.SellingPrice.toString() : car.SellingPrice.replace(/[^\d.-]/g, "");
      return parseFloat(price) >= min && parseFloat(price) <= max;
    });

    setFilteredCars(filtered);
    setVisibleCount(STEPS[0]); // back to the top of the new list
  }, [filters, data]);

  const total = filteredCars.length;
  const remaining = total - visibleCount;
  // Steps that fit, then a button for the rest once it is within the largest step
  const increments = STEPS.filter((step) => step < remaining);
  if (remaining > 0 && remaining <= Math.max(...STEPS)) increments.push(remaining);

  return (
    <div className="bg-gray-100">
      <Navbar />
      <div className="pt-20 px-6 flex flex-col items-center">
        <Filters data={data} filters={filters} setFilters={setFilters} />
        <div className="w-full max-w-6xl mt-8">
          <div className="flex flex-wrap items-baseline gap-x-3 mb-4">
            <h2 className="text-2xl font-semibold">Voitures</h2>
            <p aria-live="polite" className="text-gray-600">
              {data.length > 0 && `${total.toLocaleString("fr-CA")} ${total > 1 ? "résultats" : "résultat"}`}
            </p>
          </div>
          <div>
            {filteredCars.length > 0 ? (
              <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-6">
                {filteredCars.slice(0, visibleCount).map((car) => (
                  <CarCard key={car.VIN} car={car} />
                ))}
              </div>
            ) : (
              <p className="text-center text-gray-500">Aucune voiture disponible</p>
            )}
          </div>
          {remaining > 0 && (
            <div className="mt-6 flex flex-col items-center gap-3">
              <p className="text-gray-600">
                {visibleCount.toLocaleString("fr-CA")} sur {total.toLocaleString("fr-CA")} voitures affichées
              </p>
              <div className="flex flex-wrap justify-center gap-3">
                {increments.map((count) => (
                  <button
                    key={count}
                    type="button"
                    onClick={() => setVisibleCount(visibleCount + count)}
                    className="px-6 py-3 bg-blue-600 text-white font-semibold rounded-lg shadow-md hover:bg-blue-700 transition"
                  >
                    {count === remaining ? `Voir le reste (${count})` : `Voir ${count} de plus`}
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>
         {/* Additional Section for More Scrolling */}
         <div className="w-full max-w-6xl mt-16 mb-20">
          <h2 className="text-2xl font-semibold mb-4">Pourquoi nous choisir ?</h2>
          <p className="text-lg text-gray-700">
            Nous offrons une sélection de voitures adaptées à vos besoins avec une expérience d&apos;achat fluide et personnalisée.
            Nous offrons une sélection de voitures de qualité à des prix compétitifs. Trouvez la voiture de vos rêves grâce à nos filtres de recherche détaillés.
          </p>
        </div>
      </div>
      <Footer />
    </div>
  );
};

export default Dashboard;
