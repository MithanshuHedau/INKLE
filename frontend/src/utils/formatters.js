export const safe = (v) =>
  v === null || v === undefined || v === "" ? "—" : v;

export const formatDate = (d) => {
  if (!d) return "—";
  const date = new Date(d);
  return isNaN(date.getTime()) ? d : date.toLocaleDateString();
};
