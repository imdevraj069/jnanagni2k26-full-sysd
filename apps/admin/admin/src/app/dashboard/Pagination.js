'use client';

export default function Pagination({
  currentPage,
  totalPages,
  onPageChange,
  itemsPerPage = 10,
  total = 0,
}) {
  const startItem = (currentPage - 1) * itemsPerPage + 1;
  const endItem = Math.min(currentPage * itemsPerPage, total);

  // Show fewer page numbers on mobile
  const getPageNumbers = () => {
    const pages = [];
    const isMobile = typeof window !== 'undefined' && window.innerWidth < 768;
    const maxPages = isMobile ? 3 : 5;
    
    let startPage = Math.max(1, currentPage - Math.floor(maxPages / 2));
    let endPage = Math.min(totalPages, startPage + maxPages - 1);
    
    if (endPage - startPage < maxPages - 1) {
      startPage = Math.max(1, endPage - maxPages + 1);
    }
    
    for (let i = startPage; i <= endPage; i++) {
      pages.push(i);
    }
    
    return pages;
  };

  return (
    <div className="flex flex-col sm:flex-row items-center justify-between gap-3 p-3 md:p-4 border-t border-[var(--border-color)]">
      <p className="text-xs md:text-sm text-[var(--text-secondary)]">
        Showing {startItem} to {endItem} of {total}
      </p>

      <div className="flex gap-1 md:gap-2">
        <button
          onClick={() => onPageChange(currentPage - 1)}
          disabled={currentPage === 1}
          className="px-3 md:px-4 py-1.5 md:py-2 rounded border border-[var(--border-color)] text-xs md:text-sm font-medium hover:border-[var(--wp-primary)] transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
        >
          <span className="hidden sm:inline">Previous</span>
          <span className="sm:hidden">‹</span>
        </button>

        <div className="flex items-center gap-1">
          {getPageNumbers().map((page) => (
            <button
              key={page}
              onClick={() => onPageChange(page)}
              className={`px-2 md:px-3 py-1.5 md:py-2 rounded text-xs md:text-sm font-medium transition-all ${
                currentPage === page
                  ? 'bg-[var(--wp-primary)] text-white'
                  : 'border border-[var(--border-color)] hover:border-[var(--wp-primary)]'
              }`}
            >
              {page}
            </button>
          ))}
        </div>

        <button
          onClick={() => onPageChange(currentPage + 1)}
          disabled={currentPage === totalPages}
          className="px-3 md:px-4 py-1.5 md:py-2 rounded border border-[var(--border-color)] text-xs md:text-sm font-medium hover:border-[var(--wp-primary)] transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
        >
          <span className="hidden sm:inline">Next</span>
          <span className="sm:hidden">›</span>
        </button>
      </div>
    </div>
  );
}
