import { Link } from '@tanstack/react-router';

interface PaginationProps {
  page: number;
  totalPages: number;
  search?: string;
}

export function Pagination({ page, totalPages, search }: PaginationProps) {
  if (totalPages <= 1) return null;
  return (
    <nav aria-label="Pagination">
      {page > 1 && (
        <Link to="/characters" search={{ page: page - 1, search }}>
          Previous
        </Link>
      )}
      <span>
        Page {page} of {totalPages}
      </span>
      {page < totalPages && (
        <Link to="/characters" search={{ page: page + 1, search }}>
          Next
        </Link>
      )}
    </nav>
  );
}
