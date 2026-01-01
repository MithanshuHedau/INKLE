import { useEffect, useState, useMemo, useRef } from "react";
import { getCountries, updateTax } from "../api/taxes";
import { X, ChevronDown } from "lucide-react";

export default function EditTaxModal({ tax, onClose, onSaved }) {
  const [name, setName] = useState(tax.entity || "");
  const [gender, setGender] = useState(tax.gender || "");
  const [countryId, setCountryId] = useState(tax.countryId || "");
  const [countries, setCountries] = useState([]);
  const [countrySearch, setCountrySearch] = useState("");
  const [showCountryDropdown, setShowCountryDropdown] = useState(false);
  const modalRef = useRef(null);
  const dropdownRef = useRef(null);

  useEffect(() => {
    getCountries().then(setCountries);
  }, []);

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setShowCountryDropdown(false);
        setCountrySearch("");
      }
    };

    if (showCountryDropdown) {
      document.addEventListener("mousedown", handleClickOutside);
      return () =>
        document.removeEventListener("mousedown", handleClickOutside);
    }
  }, [showCountryDropdown]);

  const handleBackdropClick = (e) => {
    if (modalRef.current && !modalRef.current.contains(e.target)) {
      onClose();
    }
  };

  const filteredCountries = useMemo(() => {
    if (!countrySearch) return countries;
    return countries.filter((country) =>
      country.name?.toLowerCase().includes(countrySearch.toLowerCase())
    );
  }, [countries, countrySearch]);

  const selectedCountry = countries.find((c) => c.id === countryId);

  const handleSave = async () => {
    const selectedCountry = countries.find((c) => c.id === countryId);

    const updatedPayload = {
      ...tax,
      entity: name,
      gender,
      countryId,
      country: selectedCountry?.name || tax.country,
    };

    const updated = await updateTax(tax.id, updatedPayload);
    onSaved(updated);
  };

  const handleCountrySelect = (country) => {
    setCountryId(country.id);
    setShowCountryDropdown(false);
    setCountrySearch("");
  };

  return (
    <div
      className="fixed inset-0 bg-black/40 backdrop-blur-sm flex items-center justify-center z-[100] p-4 animate-fadeIn"
      onClick={handleBackdropClick}
    >
      <div
        ref={modalRef}
        className="bg-white rounded-lg w-full max-w-[480px] shadow-2xl max-h-[90vh] overflow-y-auto animate-scaleIn transform"
      >
        {/* Header */}
        <div className="flex items-center justify-between px-4 sm:px-6 py-3 sm:py-4 border-b border-gray-200 sticky top-0 bg-white z-10 animate-slideInDown">
          <h2 className="text-base sm:text-lg font-semibold text-gray-900">
            Edit Customer
          </h2>
          <button
            onClick={onClose}
            className="p-1 hover:bg-red-50 rounded transition-all duration-300 hover:rotate-90 group"
          >
            <X className="w-5 h-5 text-gray-400 group-hover:text-red-500 transition-colors duration-300" />
          </button>
        </div>

        {/* Body */}
        <div className="px-4 sm:px-6 py-4 sm:py-6 space-y-4 sm:space-y-5">
          <div className="animate-fadeInUp" style={{ animationDelay: "0.1s" }}>
            <label className="block text-sm text-gray-600 mb-2">
              Name <span className="text-red-500 animate-pulse">*</span>
            </label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all duration-300 hover:border-indigo-300 hover:shadow-md"
              placeholder="Enter name"
            />
          </div>

          <div
            className="relative animate-fadeInUp"
            ref={dropdownRef}
            style={{ animationDelay: "0.2s" }}
          >
            <label className="block text-sm text-gray-600 mb-2">Country</label>
            <button
              type="button"
              onClick={() => setShowCountryDropdown(!showCountryDropdown)}
              className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm text-left bg-white flex items-center justify-between hover:border-indigo-300 hover:shadow-md transition-all duration-300"
            >
              <span
                className={selectedCountry ? "text-gray-900" : "text-gray-400"}
              >
                {selectedCountry ? selectedCountry.name : "Select country"}
              </span>
              <ChevronDown
                className={`w-4 h-4 text-gray-400 transition-all duration-300 ${
                  showCountryDropdown ? "rotate-180 text-indigo-500" : ""
                }`}
              />
            </button>

            {showCountryDropdown && (
              <div className="absolute top-full left-0 right-0 mt-1 bg-white border border-gray-300 rounded-md shadow-xl z-50 max-h-64 animate-slideInDown">
                <div className="p-2 border-b border-gray-200 sticky top-0 bg-white">
                  <input
                    type="text"
                    placeholder="Search..."
                    value={countrySearch}
                    onChange={(e) => setCountrySearch(e.target.value)}
                    className="w-full px-3 py-2 border border-gray-300 rounded text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 transition-all duration-300"
                    autoFocus
                  />
                </div>
                <div className="max-h-48 overflow-y-auto">
                  {filteredCountries.length > 0 ? (
                    filteredCountries.map((country, idx) => (
                      <button
                        key={country.id}
                        type="button"
                        onClick={() => handleCountrySelect(country)}
                        className="w-full text-left px-4 py-2.5 text-sm hover:bg-gradient-to-r hover:from-indigo-50 hover:to-purple-50 transition-all duration-300 flex items-center justify-between group animate-fadeInUp"
                        style={{ animationDelay: `${idx * 0.05}s` }}
                      >
                        <div className="flex items-center gap-2">
                          <div
                            className={`w-2 h-2 rounded-full transition-all duration-300 ${
                              countryId === country.id
                                ? "bg-indigo-600 scale-125"
                                : "bg-gray-300 group-hover:bg-indigo-400"
                            }`}
                          />
                          <span className="text-gray-700 group-hover:text-indigo-700 transition-colors duration-300">
                            {country.name}
                          </span>
                        </div>
                        <svg
                          className="w-4 h-4 text-indigo-600 opacity-0 group-hover:opacity-100 transform translate-x-2 group-hover:translate-x-0 transition-all duration-300"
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
                    ))
                  ) : (
                    <div className="px-4 py-3 text-sm text-gray-500 text-center animate-pulse">
                      No countries found
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Footer */}
        <div className="flex flex-col-reverse sm:flex-row items-stretch sm:items-center justify-end gap-2 sm:gap-3 px-4 sm:px-6 py-3 sm:py-4 bg-gray-50 border-t border-gray-200 rounded-b-lg sticky bottom-0 animate-slideInUp">
          <button
            onClick={onClose}
            className="w-full sm:w-auto px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-200 rounded-md transition-all duration-300 hover:scale-105"
          >
            Cancel
          </button>
          <button
            onClick={handleSave}
            className="w-full sm:w-auto px-4 py-2 text-sm font-medium text-white bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-700 hover:to-purple-700 rounded-md transition-all duration-300 shadow-md hover:shadow-lg hover:scale-105 transform"
          >
            Save
          </button>
        </div>
      </div>
    </div>
  );
}
