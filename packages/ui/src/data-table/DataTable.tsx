import React from 'react';
import { FiChevronLeft, FiChevronRight, FiInbox } from 'react-icons/fi';

// ─── Types ───────────────────────────────────────────────────────────────────

export interface DataTableColumn<T> {
    /** Unique key identifier for the column */
    key: string;
    /** Header label displayed in thead */
    label: React.ReactNode;
    /** Text alignment (default: 'left') */
    align?: 'left' | 'center' | 'right';
    /** Additional className applied to the th element */
    headerClassName?: string;
    /** Custom render function for the cell content. If omitted, renders `row[key]` */
    render?: (row: T, index: number) => React.ReactNode;
}

export interface DataTablePagination {
    /** Current page number (1-indexed) */
    page: number;
    /** Total number of pages */
    totalPages: number;
    /** Total number of items */
    total: number;
    /** Items per page */
    limit: number;
    /** Callback when page changes */
    onPageChange: (page: number) => void;
    /** Label for items, e.g. "products", "users" (default: "items") */
    itemLabel?: string;
}

export interface DataTableProps<T> {
    /** Column definitions */
    columns: DataTableColumn<T>[];
    /** Array of data rows */
    data: T[];
    /** Function to extract a unique key from each row */
    rowKey: (row: T) => string;
    /** Show loading spinner */
    loading?: boolean;
    /** Loading message (default: "Loading...") */
    loadingMessage?: string;
    /** Icon shown in empty state */
    emptyIcon?: React.ReactNode;
    /** Title shown when data is empty */
    emptyTitle?: string;
    /** Description shown when data is empty */
    emptyMessage?: string;
    /** Optional action button/element shown in empty state */
    emptyAction?: React.ReactNode;
    /** Callback when a row is clicked */
    onRowClick?: (row: T) => void;
    /** Custom className for individual rows */
    rowClassName?: (row: T) => string;
    /** Pagination configuration */
    pagination?: DataTablePagination;
    /** Additional className for the outer wrapper */
    className?: string;
}

// ─── Component ───────────────────────────────────────────────────────────────

export function DataTable<T>({
    columns,
    data,
    rowKey,
    loading = false,
    loadingMessage = 'Loading...',
    emptyIcon,
    emptyTitle = 'No data found',
    emptyMessage,
    emptyAction,
    onRowClick,
    rowClassName,
    pagination,
    className = '',
}: DataTableProps<T>) {
    // ── Loading State ──────────────────────────────────────────────────────────
    if (loading) {
        return (
            <div className={`card-base overflow-hidden ${className}`}>
                <div className="flex items-center justify-center py-12">
                    <div className="text-center">
                        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto mb-4" />
                        <p className="text-text-secondary">{loadingMessage}</p>
                    </div>
                </div>
            </div>
        );
    }

    // ── Empty State ────────────────────────────────────────────────────────────
    if (data.length === 0) {
        return (
            <div className={`card-base overflow-hidden ${className}`}>
                <div className="text-center py-12">
                    <div className="mx-auto text-4xl text-text-secondary mb-4 opacity-50 flex justify-center">
                        {emptyIcon || <FiInbox />}
                    </div>
                    <h3 className="text-lg font-semibold text-text-primary mb-2">{emptyTitle}</h3>
                    {emptyMessage && (
                        <p className="text-text-secondary mb-4">{emptyMessage}</p>
                    )}
                    {emptyAction}
                </div>
            </div>
        );
    }

    // ── Table ──────────────────────────────────────────────────────────────────
    return (
        <div className={`card-base overflow-hidden ${className}`}>
            <div className="overflow-x-auto">
                <table className="w-full">
                    <thead className="bg-surface-highlight border-b border-border-subtle">
                        <tr>
                            {columns.map((col) => (
                                <th
                                    key={col.key}
                                    className={`table-header ${col.align === 'right' ? 'text-right' : col.align === 'center' ? 'text-center' : ''} ${col.headerClassName || ''}`}
                                >
                                    {col.label}
                                </th>
                            ))}
                        </tr>
                    </thead>
                    <tbody className="bg-surface divide-y divide-border-subtle">
                        {data.map((row, index) => (
                            <tr
                                key={rowKey(row)}
                                onClick={onRowClick ? () => onRowClick(row) : undefined}
                                className={`transition-colors ${onRowClick ? 'cursor-pointer' : ''} ${rowClassName ? rowClassName(row) : 'hover:bg-surface-highlight'}`}
                            >
                                {columns.map((col) => (
                                    <td
                                        key={col.key}
                                        className={`table-cell ${col.align === 'right' ? 'text-right' : col.align === 'center' ? 'text-center' : ''}`}
                                    >
                                        {col.render
                                            ? col.render(row, index)
                                            : (row as Record<string, unknown>)[col.key] as React.ReactNode}
                                    </td>
                                ))}
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>

            {/* Pagination */}
            {pagination && pagination.totalPages > 1 && (
                <Pagination {...pagination} />
            )}
        </div>
    );
}

// ─── Pagination Sub-component ────────────────────────────────────────────────

function Pagination({
    page,
    totalPages,
    total,
    limit,
    onPageChange,
    itemLabel = 'items',
}: DataTablePagination) {
    const from = (page - 1) * limit + 1;
    const to = Math.min(page * limit, total);

    // Build visible page numbers (max 5 with sliding window)
    const pageNumbers: number[] = [];
    const maxVisible = 5;
    const half = Math.floor(maxVisible / 2);

    let start = Math.max(1, page - half);
    let end = Math.min(totalPages, start + maxVisible - 1);

    // Adjust start if we're near the end
    if (end - start + 1 < maxVisible) {
        start = Math.max(1, end - maxVisible + 1);
    }

    for (let i = start; i <= end; i++) {
        pageNumbers.push(i);
    }

    return (
        <div className="px-6 py-4 border-t border-border-subtle flex items-center justify-between">
            <div className="text-sm text-text-secondary">
                Showing{' '}
                <span className="font-medium text-text-primary">{from}</span> to{' '}
                <span className="font-medium text-text-primary">{to}</span> of{' '}
                <span className="font-medium text-text-primary">{total}</span> {itemLabel}
            </div>
            <div className="flex items-center gap-2">
                <button
                    onClick={() => onPageChange(Math.max(1, page - 1))}
                    disabled={page === 1}
                    className="p-2 border border-border-subtle rounded-lg hover:bg-surface-highlight disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                >
                    <FiChevronLeft className="text-lg" />
                </button>
                <div className="flex items-center gap-1">
                    {pageNumbers.map((pageNum) => (
                        <button
                            key={pageNum}
                            onClick={() => onPageChange(pageNum)}
                            className={`px-3 py-1 text-sm rounded-lg transition-colors ${page === pageNum
                                ? 'bg-primary text-white'
                                : 'text-text-secondary hover:bg-surface-highlight'
                                }`}
                        >
                            {pageNum}
                        </button>
                    ))}
                </div>
                <button
                    onClick={() => onPageChange(Math.min(totalPages, page + 1))}
                    disabled={page === totalPages}
                    className="p-2 border border-border-subtle rounded-lg hover:bg-surface-highlight disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                >
                    <FiChevronRight className="text-lg" />
                </button>
            </div>
        </div>
    );
}
