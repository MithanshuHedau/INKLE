const BASE = "https://685013d7e7c42cfd17974a33.mockapi.io";

export const getTaxes = async () => {
  const res = await fetch(`${BASE}/taxes`);
  return res.json();
};

export const updateTax = async (id, payload) => {
  const res = await fetch(`${BASE}/taxes/${id}`, {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
  return res.json();
};

export const getCountries = async () => {
  const res = await fetch(`${BASE}/countries`);
  return res.json();
};
