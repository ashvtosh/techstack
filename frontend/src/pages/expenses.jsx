// src/components/TripExpenses.jsx
import React, { useMemo, useState } from "react";

export default function TripExpenses() {
  // controlled inputs start as empty strings (no prefilled numbers)
  const [people, setPeople] = useState("");
  const [days, setDays] = useState("");
  const [flightPerPerson, setFlightPerPerson] = useState("");
  const [hotelPerNightPerPerson, setHotelPerNightPerPerson] = useState("");
  const [foodPerDayPerPerson, setFoodPerDayPerPerson] = useState("");
  const [transportPerDayPerPerson, setTransportPerDayPerPerson] = useState("");

  // Activities: list of { name, price }
  const [activities, setActivities] = useState([]);
  const [activityName, setActivityName] = useState("");
  const [activityPrice, setActivityPrice] = useState("");

  // helper to parse a numeric input (treat empty or invalid as 0)
  const toNumber = (v) => {
    if (v === null || v === undefined) return 0;
    const n = parseFloat(String(v).replace(/[^0-9.\-]/g, ""));
    return Number.isFinite(n) ? n : 0;
  };

  // activities total computed from the activities array
  const activitiesTotalFromList = useMemo(() => {
    return activities.reduce((sum, a) => sum + toNumber(a.price), 0);
  }, [activities]);

  // memoized calculations
  const costs = useMemo(() => {
    const ppl = Math.max(0, Math.floor(toNumber(people)));
    const ndays = Math.max(0, Math.floor(toNumber(days)));

    const flight = toNumber(flightPerPerson) * ppl;
    const hotel = toNumber(hotelPerNightPerPerson) * ndays * ppl;
    const food = toNumber(foodPerDayPerPerson) * ndays * ppl;
    const transport = toNumber(transportPerDayPerPerson) * ndays * ppl;
    const activitiesTotal = activitiesTotalFromList;

    const total = flight + hotel + food + transport + activitiesTotal;

    return {
      flight,
      hotel,
      food,
      transport,
      activities: activitiesTotal,
      total,
      ppl,
      ndays,
    };
  }, [
    people,
    days,
    flightPerPerson,
    hotelPerNightPerPerson,
    foodPerDayPerPerson,
    transportPerDayPerPerson,
    activitiesTotalFromList,
  ]);

  // small helper to format money
  const fmt = (v) =>
    v === 0 ? "$0.00" : v.toLocaleString(undefined, { style: "currency", currency: "USD" });

  // Activities: add item
  const addActivity = () => {
    const name = (activityName || "").trim();
    const price = toNumber(activityPrice);
    if (!name) return; // ignore empty names
    // create new activities array
    setActivities((prev) => [...prev, { name, price }]);
    setActivityName("");
    setActivityPrice("");
  };

  // remove activity by index
  const removeActivity = (index) => {
    setActivities((prev) => prev.filter((_, i) => i !== index));
  };

  return (
    <div className="max-w-6xl mx-auto p-6">
      <h1 className="text-3xl font-semibold mb-6">Trip Expense Calculator</h1>

      <div className="grid md:grid-cols-3 gap-6">
        {/* LEFT: form */}
        <form autoComplete="off" className="col-span-2 space-y-4" onSubmit={(e) => e.preventDefault()}>
          <div>
            <label className="block text-sm font-medium text-gray-700">People</label>
            <input
              name="people_no_abc"
              autoComplete="off"
              inputMode="numeric"
              value={people}
              onChange={(e) => setPeople(e.target.value)}
              placeholder="Number of people"
              className="mt-1 p-3 w-full border rounded"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700">Days</label>
            <input
              name="days_no_abc"
              autoComplete="off"
              inputMode="numeric"
              value={days}
              onChange={(e) => setDays(e.target.value)}
              placeholder="Number of days"
              className="mt-1 p-3 w-full border rounded"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700">Flight per person (USD)</label>
            <input
              name="flight_no_abc"
              autoComplete="off"
              inputMode="decimal"
              value={flightPerPerson}
              onChange={(e) => setFlightPerPerson(e.target.value)}
              placeholder="e.g. 200"
              className="mt-1 p-3 w-full border rounded"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700">Hotel per night per person (USD)</label>
            <input
              name="hotel_no_abc"
              autoComplete="off"
              inputMode="decimal"
              value={hotelPerNightPerPerson}
              onChange={(e) => setHotelPerNightPerPerson(e.target.value)}
              placeholder="e.g. 50"
              className="mt-1 p-3 w-full border rounded"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700">Daily food per person (USD)</label>
            <input
              name="food_no_abc"
              autoComplete="off"
              inputMode="decimal"
              value={foodPerDayPerPerson}
              onChange={(e) => setFoodPerDayPerPerson(e.target.value)}
              placeholder="e.g. 20"
              className="mt-1 p-3 w-full border rounded"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700">Transport per day per person (USD)</label>
            <input
              name="transport_no_abc"
              autoComplete="off"
              inputMode="decimal"
              value={transportPerDayPerPerson}
              onChange={(e) => setTransportPerDayPerPerson(e.target.value)}
              placeholder="e.g. 10"
              className="mt-1 p-3 w-full border rounded"
            />
          </div>

          {/* Activities input section */}
          <div className="mt-4 p-4 border rounded bg-gray-50">
            <h3 className="font-semibold mb-3">Activities</h3>

            <div className="grid grid-cols-3 gap-3 items-end">
              <div className="col-span-2">
                <label className="block text-sm text-gray-700">Activity name</label>
                <input
                  value={activityName}
                  onChange={(e) => setActivityName(e.target.value)}
                  placeholder="e.g. Snorkeling"
                  className="mt-1 p-2 w-full border rounded"
                />
              </div>

              <div>
                <label className="block text-sm text-gray-700">Price (USD)</label>
                <input
                  value={activityPrice}
                  onChange={(e) => setActivityPrice(e.target.value)}
                  placeholder="e.g. 30"
                  inputMode="decimal"
                  className="mt-1 p-2 w-full border rounded"
                />
              </div>
            </div>

            <div className="mt-3 flex gap-2">
              <button
                type="button"
                onClick={addActivity}
                className="px-4 py-2 bg-indigo-600 text-white rounded"
              >
                Add Activity
              </button>
              <div className="text-sm text-gray-500 pt-2">Activities will be added to the total automatically.</div>
            </div>

            {/* Activities list */}
            <div className="mt-4 space-y-2">
              {activities.length === 0 && <div className="text-gray-500">No activities added.</div>}
              {activities.map((a, idx) => (
                <div key={idx} className="flex items-center justify-between bg-white p-2 rounded border">
                  <div>
                    <div className="font-medium">{a.name}</div>
                    <div className="text-sm text-gray-600">{fmt(a.price)}</div>
                  </div>
                  <div>
                    <button
                      onClick={() => removeActivity(idx)}
                      className="text-sm text-red-600 hover:underline"
                    >
                      Remove
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </form>

        {/* RIGHT: summary */}
        <div className="p-6 bg-white rounded shadow">
          <h3 className="text-xl font-semibold mb-4">Estimated Costs</h3>

          <div className="grid grid-cols-2 gap-2">
            <div>Flights</div>
            <div className="text-right">{fmt(costs.flight)}</div>

            <div>Hotel</div>
            <div className="text-right">{fmt(costs.hotel)}</div>

            <div>Food</div>
            <div className="text-right">{fmt(costs.food)}</div>

            <div>Transport</div>
            <div className="text-right">{fmt(costs.transport)}</div>

            <div>Activities</div>
            <div className="text-right">{fmt(costs.activities)}</div>
          </div>

          <hr className="my-4" />

          <div className="flex justify-between items-center">
            <div className="text-lg font-bold">Total</div>
            <div className="text-2xl font-extrabold">{fmt(costs.total)}</div>
          </div>

          <div className="mt-4 text-sm text-gray-500">
            Tips:
            <ul className="list-disc ml-5">
              <li>Leave fields blank to treat them as zero.</li>
              <li>Use numeric values only. Decimal allowed.</li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
}
