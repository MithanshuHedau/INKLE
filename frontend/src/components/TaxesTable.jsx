import {
  useReactTable,
  getCoreRowModel,
  flexRender,
} from "@tanstack/react-table";
import { useEffect, useState, useRef, useMemo } from "react";
import { getTaxes, getCountries } from "../api/taxes";
import EditTaxModal from "./EditTaxModal";
import { Filter, FileText, TrendingUp, Search, Menu, X } from "lucide-react";
import { safe, formatDate } from "../utils/formatters";

export default function TaxesTable() {
  const [data, setData] = useState([]);
  const [selected, setSelected] = useState(null);
  const [countries, setCountries] = useState([]);
  const [countryFilters, setCountryFilters] = useState([]);
  const [showDropdown, setShowDropdown] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");
  const [globalSearch, setGlobalSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [showMobileStats, setShowMobileStats] = useState(false);
  const dropdownRef = useRef(null);

  useEffect(() => {
    Promise.all([getTaxes(), getCountries()])
      .then(([taxesData, countriesData]) => {
        console.log(
          "Gender values:",
          taxesData.map((t) => t.gender)
        );
        setData(taxesData);
        setCountries(countriesData);
      })
      .catch((error) => console.error("Error fetching data:", error))
      .finally(() => setLoading(false));
  }, []);

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setShowDropdown(false);
        setSearchTerm("");
      }
    };

    if (showDropdown) {
      document.addEventListener("mousedown", handleClickOutside);
      return () =>
        document.removeEventListener("mousedown", handleClickOutside);
    }
  }, [showDropdown]);

  const filteredData = useMemo(() => {
    let result = data;

    // Apply country filter
    if (countryFilters.length > 0) {
      result = result.filter((tax) => countryFilters.includes(tax.country));
    }

    // Apply global search
    if (globalSearch) {
      const search = globalSearch.toLowerCase();
      result = result.filter(
        (tax) =>
          tax.entity?.toLowerCase().includes(search) ||
          tax.gender?.toLowerCase().includes(search) ||
          tax.country?.toLowerCase().includes(search)
      );
    }

    return result;
  }, [data, countryFilters, globalSearch]);

  const filteredCountries = useMemo(() => {
    if (!searchTerm) return countries;
    return countries.filter((country) =>
      country.name?.toLowerCase().includes(searchTerm.toLowerCase())
    );
  }, [countries, searchTerm]);

  const handleCountryToggle = (countryName) => {
    setCountryFilters((prev) =>
      prev.includes(countryName)
        ? prev.filter((c) => c !== countryName)
        : [...prev, countryName]
    );
  };

  const maleCount = useMemo(() => {
    return data.filter((tax) => tax.gender?.toLowerCase() === "male").length;
  }, [data]);

  const femaleCount = useMemo(() => {
    return data.filter((tax) => tax.gender?.toLowerCase() === "female").length;
  }, [data]);

  const columns = [
    {
      accessorKey: "entity",
      header: "Entity",
      cell: ({ getValue }) => (
        <span className="text-indigo-600 font-medium">{safe(getValue())}</span>
      ),
    },
    {
      accessorKey: "gender",
      header: "Gender",
      cell: ({ getValue }) => {
        const gender = getValue();
        return (
          <span
            className={`inline-flex items-center px-3 py-1 rounded-md text-sm font-medium ${
              gender === "Male"
                ? "bg-red-50 text-red-700"
                : "bg-blue-50 text-blue-700"
            }`}
          >
            {safe(gender)}
          </span>
        );
      },
    },
    {
      accessorKey: "requestDate",
      header: "Request date",
      cell: ({ getValue }) => (
        <span className="text-gray-700">{formatDate(getValue())}</span>
      ),
    },
    {
      accessorKey: "country",
      header: () => (
        <div className="flex items-center gap-2">
          <span>Country</span>
          <div className="relative" ref={dropdownRef}>
            <button
              onClick={(e) => {
                e.stopPropagation();
                setShowDropdown(!showDropdown);
              }}
              className="p-1 hover:bg-gray-100 rounded transition"
            >
              <Filter className="w-4 h-4 text-indigo-600" />
            </button>

            {showDropdown && (
              <div className="absolute right-0 top-full mt-2 w-56 bg-white border rounded-lg shadow-xl z-50">
                <div className="p-3 border-b">
                  <input
                    type="text"
                    placeholder="Search countries..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="w-full px-3 py-2 border rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
                    autoFocus
                  />
                </div>
                <div className="max-h-60 overflow-y-auto p-2">
                  {filteredCountries.map((country) => (
                    <label
                      key={country.id}
                      className="flex items-center gap-3 px-3 py-2 hover:bg-gray-50 rounded cursor-pointer transition"
                    >
                      <input
                        type="checkbox"
                        checked={countryFilters.includes(country.name)}
                        onChange={() => handleCountryToggle(country.name)}
                        className="w-4 h-4 rounded border-gray-300 text-indigo-600 focus:ring-indigo-500"
                      />
                      <span className="text-sm text-gray-700">
                        {country.name}
                      </span>
                    </label>
                  ))}
                  {filteredCountries.length === 0 && (
                    <div className="px-3 py-2 text-sm text-gray-500">
                      No countries found
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>
        </div>
      ),
      cell: ({ getValue }) => (
        <span className="text-gray-700">{safe(getValue())}</span>
      ),
    },
    {
      id: "edit",
      header: "",
      cell: ({ row }) => (
        <button
          onClick={() => setSelected(row.original)}
          className="p-2 hover:bg-gray-100 rounded transition"
        >
          <svg
            className="w-5 h-5 text-gray-400"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.572L16.732 3.732z"
            />
          </svg>
        </button>
      ),
    },
  ];

  const table = useReactTable({
    data: filteredData,
    columns,
    getCoreRowModel: getCoreRowModel(),
  });

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center px-4">
        <div className="text-gray-600">Loading...</div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 via-blue-50 to-indigo-50 p-4 sm:p-6 lg:p-8 animate-fadeIn">
      <div className="max-w-7xl mx-auto">
        {/* Beautiful Header */}
        <div className="mb-6 lg:mb-10">
          <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4 mb-4">
            <div className="flex items-center justify-between gap-3 sm:gap-4 animate-slideInLeft">
              <div className="flex items-center gap-3 sm:gap-4">
                <div className="p-2.5 sm:p-3 bg-gradient-to-br from-indigo-500 to-purple-600 rounded-xl sm:rounded-2xl shadow-lg transform hover:scale-110 hover:rotate-3 transition-all duration-300">
                  <FileText className="w-6 h-6 sm:w-8 sm:h-8 text-white animate-pulse" />
                </div>
                <div className="flex-1">
                  <h1 className="text-xl sm:text-2xl lg:text-4xl font-bold bg-gradient-to-r from-gray-900 via-indigo-900 to-purple-900 bg-clip-text text-transparent animate-slideInDown">
                    Tax Requests Dashboard
                  </h1>
                  <p className="text-xs sm:text-sm lg:text-base text-gray-600 mt-1 flex items-center gap-2 animate-slideInUp">
                    <TrendingUp className="w-3 h-3 sm:w-4 sm:h-4 text-indigo-500 animate-bounce" />
                    <span className="hidden sm:inline">
                      Manage and track all tax-related requests with ease
                    </span>
                    <span className="sm:hidden">Manage tax requests</span>
                  </p>
                </div>
              </div>

              {/* Mobile Hamburger Menu */}
              <button
                onClick={() => setShowMobileStats(!showMobileStats)}
                className="lg:hidden p-2 hover:bg-white/50 rounded-lg transition-all duration-300 hover:scale-110"
              >
                {showMobileStats ? (
                  <X className="w-6 h-6 text-gray-700 animate-spin" />
                ) : (
                  <Menu className="w-6 h-6 text-gray-700 animate-pulse" />
                )}
              </button>
            </div>

            {/* Global Search */}
            <div className="relative w-full lg:w-96 animate-slideInRight">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400 transition-all duration-300 hover:text-indigo-500" />
              <input
                type="text"
                placeholder="Search by entity, gender, or country..."
                value={globalSearch}
                onChange={(e) => setGlobalSearch(e.target.value)}
                className="w-full pl-10 pr-4 py-2.5 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent shadow-sm hover:shadow-md transition-all duration-300 transform hover:scale-[1.02]"
              />
              {globalSearch && (
                <button
                  onClick={() => setGlobalSearch("")}
                  className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-gray-600 hover:rotate-90 transition-all duration-300"
                >
                  <svg
                    className="w-5 h-5"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M6 18L18 6M6 6l12 12"
                    />
                  </svg>
                </button>
              )}
            </div>
          </div>

          {/* Stats Cards - Hidden on mobile by default, shown when hamburger clicked */}
          <div
            className={`grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3 sm:gap-4 mt-4 sm:mt-6 transition-all duration-500 ease-in-out ${
              showMobileStats
                ? "opacity-100 translate-y-0"
                : "opacity-0 -translate-y-4 hidden lg:grid lg:opacity-100 lg:translate-y-0"
            }`}
          >
            <div
              className="bg-white rounded-lg sm:rounded-xl p-3 sm:p-4 border border-indigo-100 shadow-sm hover:shadow-xl hover:scale-105 hover:-translate-y-1 transition-all duration-300 animate-fadeInUp"
              style={{ animationDelay: "0.1s" }}
            >
              <div className="flex flex-col sm:flex-row items-start sm:items-center sm:justify-between gap-2">
                <div className="flex-1">
                  <p className="text-xs sm:text-sm text-gray-600">
                    Total Requests
                  </p>
                  <p className="text-xl sm:text-2xl font-bold text-gray-900 animate-countUp">
                    {data.length}
                  </p>
                </div>
                <div className="p-2 sm:p-3 bg-indigo-50 rounded-lg transform hover:rotate-12 transition-transform duration-300">
                  <FileText className="w-4 h-4 sm:w-6 sm:h-6 text-indigo-600" />
                </div>
              </div>
            </div>
            <div
              className="bg-white rounded-lg sm:rounded-xl p-3 sm:p-4 border border-red-100 shadow-sm hover:shadow-xl hover:scale-105 hover:-translate-y-1 transition-all duration-300 animate-fadeInUp"
              style={{ animationDelay: "0.2s" }}
            >
              <div className="flex flex-col sm:flex-row items-start sm:items-center sm:justify-between gap-2">
                <div className="flex-1">
                  <p className="text-xs sm:text-sm text-gray-600">Male</p>
                  <p className="text-xl sm:text-2xl font-bold text-gray-900">
                    {maleCount}
                  </p>
                </div>
                <div className="p-2 sm:p-3 bg-red-50 rounded-lg transform hover:rotate-12 transition-transform duration-300">
                  <svg
                    className="w-4 h-4 sm:w-6 sm:h-6 text-red-600"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z"
                    />
                  </svg>
                </div>
              </div>
            </div>
            <div
              className="bg-white rounded-lg sm:rounded-xl p-3 sm:p-4 border border-blue-100 shadow-sm hover:shadow-xl hover:scale-105 hover:-translate-y-1 transition-all duration-300 animate-fadeInUp"
              style={{ animationDelay: "0.3s" }}
            >
              <div className="flex flex-col sm:flex-row items-start sm:items-center sm:justify-between gap-2">
                <div className="flex-1">
                  <p className="text-xs sm:text-sm text-gray-600">Female</p>
                  <p className="text-xl sm:text-2xl font-bold text-gray-900">
                    {femaleCount}
                  </p>
                </div>
                <div className="p-2 sm:p-3 bg-blue-50 rounded-lg transform hover:rotate-12 transition-transform duration-300">
                  <svg
                    className="w-4 h-4 sm:w-6 sm:h-6 text-blue-600"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z"
                    />
                  </svg>
                </div>
              </div>
            </div>
            <div
              className="bg-white rounded-lg sm:rounded-xl p-3 sm:p-4 border border-green-100 shadow-sm hover:shadow-xl hover:scale-105 hover:-translate-y-1 transition-all duration-300 animate-fadeInUp"
              style={{ animationDelay: "0.4s" }}
            >
              <div className="flex flex-col sm:flex-row items-start sm:items-center sm:justify-between gap-2">
                <div className="flex-1">
                  <p className="text-xs sm:text-sm text-gray-600">Countries</p>
                  <p className="text-xl sm:text-2xl font-bold text-gray-900">
                    {countries.length}
                  </p>
                </div>
                <div className="p-2 sm:p-3 bg-green-50 rounded-lg transform hover:rotate-12 transition-transform duration-300">
                  <svg
                    className="w-4 h-4 sm:w-6 sm:h-6 text-green-600"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M3.055 11H5a2 2 0 012 2v1a2 2 0 002 2 2 2 0 012 2v2.945M8 3.935V5.5A2.5 2.5 0 0010.5 8h.5a2 2 0 012 2 2 2 0 104 0 2 2 0 012-2h1.064M15 20.488V18a2 2 0 012-2h3.064M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
                    />
                  </svg>
                </div>
              </div>
            </div>
            <div
              className="bg-white rounded-lg sm:rounded-xl p-3 sm:p-4 border border-purple-100 shadow-sm hover:shadow-xl hover:scale-105 hover:-translate-y-1 transition-all duration-300 col-span-2 sm:col-span-1 animate-fadeInUp"
              style={{ animationDelay: "0.5s" }}
            >
              <div className="flex flex-col sm:flex-row items-start sm:items-center sm:justify-between gap-2">
                <div className="flex-1">
                  <p className="text-xs sm:text-sm text-gray-600">Filtered</p>
                  <p className="text-xl sm:text-2xl font-bold text-gray-900">
                    {filteredData.length}
                  </p>
                </div>
                <div className="p-2 sm:p-3 bg-purple-50 rounded-lg transform hover:rotate-12 transition-transform duration-300">
                  <Filter className="w-4 h-4 sm:w-6 sm:h-6 text-purple-600" />
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Table - Mobile Card View & Desktop Table View */}
        <div
          className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden hover:shadow-lg transition-shadow duration-300 animate-fadeInUp"
          style={{ animationDelay: "0.6s" }}
        >
          {/* Desktop Table View */}
          <div className="hidden lg:block overflow-x-auto">
            <table className="w-full">
              <thead>
                {table.getHeaderGroups().map((hg) => (
                  <tr key={hg.id} className="border-b border-gray-200 bg-white">
                    {hg.headers.map((h) => (
                      <th
                        key={h.id}
                        className="px-6 py-4 text-left text-sm font-medium text-gray-600"
                      >
                        {flexRender(h.column.columnDef.header, h.getContext())}
                      </th>
                    ))}
                  </tr>
                ))}
              </thead>

              <tbody className="bg-white">
                {table.getRowModel().rows.map((row, idx) => (
                  <tr
                    key={row.id}
                    className={`border-b border-gray-100 hover:bg-gradient-to-r hover:from-indigo-50/50 hover:to-purple-50/50 transition-all duration-300 hover:scale-[1.01] ${
                      idx % 2 === 0 ? "bg-white" : "bg-gray-50/30"
                    }`}
                    style={{
                      animation: "fadeInUp 0.5s ease-out",
                      animationDelay: `${idx * 0.05}s`,
                      animationFillMode: "both",
                    }}
                  >
                    {row.getVisibleCells().map((cell) => (
                      <td key={cell.id} className="px-6 py-4 text-sm">
                        {flexRender(
                          cell.column.columnDef.cell,
                          cell.getContext()
                        )}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Mobile Card View */}
          <div className="lg:hidden divide-y divide-gray-200">
            {table.getRowModel().rows.map((row, idx) => (
              <div
                key={row.id}
                className="p-4 hover:bg-gradient-to-r hover:from-indigo-50/50 hover:to-purple-50/50 transition-all duration-300 hover:scale-[1.02] cursor-pointer"
                style={{
                  animation: "fadeInUp 0.5s ease-out",
                  animationDelay: `${idx * 0.1}s`,
                  animationFillMode: "both",
                }}
              >
                <div className="space-y-3">
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <p className="text-xs text-gray-500 mb-1">Entity</p>
                      <p className="text-sm font-medium text-indigo-600">
                        {safe(row.original.entity)}
                      </p>
                    </div>
                    <button
                      onClick={() => setSelected(row.original)}
                      className="p-2 hover:bg-gray-100 rounded transition"
                    >
                      <svg
                        className="w-5 h-5 text-gray-400"
                        fill="none"
                        stroke="currentColor"
                        viewBox="0 0 24 24"
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth={2}
                          d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.572L16.732 3.732z"
                        />
                      </svg>
                    </button>
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <p className="text-xs text-gray-500 mb-1">Gender</p>
                      <span
                        className={`inline-flex items-center px-2 py-1 rounded text-xs font-medium ${
                          row.original.gender === "Male"
                            ? "bg-red-50 text-red-700"
                            : "bg-blue-50 text-blue-700"
                        }`}
                      >
                        {safe(row.original.gender)}
                      </span>
                    </div>
                    <div>
                      <p className="text-xs text-gray-500 mb-1">Country</p>
                      <p className="text-sm text-gray-700">
                        {safe(row.original.country)}
                      </p>
                    </div>
                  </div>

                  <div>
                    <p className="text-xs text-gray-500 mb-1">Request Date</p>
                    <p className="text-sm text-gray-700">
                      {formatDate(row.original.requestDate)}
                    </p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {selected && (
        <EditTaxModal
          tax={selected}
          onClose={() => setSelected(null)}
          onSaved={(updated) => {
            setData((prev) =>
              prev.map((t) => (t.id === updated.id ? updated : t))
            );
            setSelected(null);
          }}
        />
      )}
    </div>
  );
}
