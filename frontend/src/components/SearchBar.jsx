import { useState, useMemo } from "react";

export default function SearchBar({ data = [], onSearch }) {
  const [query, setQuery] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 10;

  // Filter logic
  const filteredData = useMemo(() => {
    return data.filter(
      (c) =>
        (c.name || "").toLowerCase().includes(query.toLowerCase()) ||
        (c.cnic || "").includes(query)
    );
  }, [data, query]);

  const totalPages = Math.ceil(filteredData.length / itemsPerPage);

  if (currentPage > totalPages && totalPages > 0) {
    setCurrentPage(1);
  }

  // Paginate data
  const paginatedData = useMemo(() => {
    const start = (currentPage - 1) * itemsPerPage;
    return filteredData.slice(start, start + itemsPerPage);
  }, [filteredData, currentPage]);

  // Send (rows + pagination info) to parent
  useMemo(() => {
    onSearch(paginatedData, {
      currentPage,
      totalPages,
      setCurrentPage,
    });
  }, [paginatedData, currentPage, totalPages, onSearch]);

  return (
    <div className="w-full mb-4">
      {/* Search input */}
      <div className="flex justify-end mb-2">
        <input
          type="text"
          placeholder="Search by Name or CNIC"
          value={query}
          onChange={(e) => {
            setQuery(e.target.value);
            setCurrentPage(1);
          }}
          className="p-2 border border-gray-300 rounded-md w-64 focus:outline-none focus:ring-2 focus:ring-purple-500 bg-white text-black"
        />
      </div>
    </div>
  );
}
