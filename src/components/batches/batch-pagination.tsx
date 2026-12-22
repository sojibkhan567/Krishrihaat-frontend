// src/components/batches/batch-pagination.tsx
import {
  Pagination,
  PaginationContent,
  PaginationItem,
  PaginationLink,
  PaginationNext,
  PaginationPrevious,
} from "@/components/ui/pagination";

interface BatchPaginationProps {
  page: number;
  totalPages: number;
  baseQuery: string; // query string WITHOUT the `page` param
}

function hrefFor(baseQuery: string, page: number) {
  const params = new URLSearchParams(baseQuery);
  params.set("page", String(page));
  return `/batches?${params.toString()}`;
}

export function BatchPagination({
  page,
  totalPages,
  baseQuery,
}: BatchPaginationProps) {
  return (
    <Pagination className="mt-8">
      <PaginationContent>
        <PaginationItem>
          <PaginationPrevious
            href={hrefFor(baseQuery, Math.max(1, page - 1))}
            className={
              page === 1 ? "pointer-events-none opacity-50" : undefined
            }
          />
        </PaginationItem>
        {Array.from({ length: totalPages }).map((_, i) => (
          <PaginationItem key={i}>
            <PaginationLink
              href={hrefFor(baseQuery, i + 1)}
              isActive={page === i + 1}
            >
              {i + 1}
            </PaginationLink>
          </PaginationItem>
        ))}
        <PaginationItem>
          <PaginationNext
            href={hrefFor(baseQuery, Math.min(totalPages, page + 1))}
            className={
              page === totalPages ? "pointer-events-none opacity-50" : undefined
            }
          />
        </PaginationItem>
      </PaginationContent>
    </Pagination>
  );
}
