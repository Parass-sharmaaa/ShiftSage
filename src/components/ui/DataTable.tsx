import React, { useState, useMemo } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"
import { Pagination, PaginationContent, PaginationItem, PaginationLink, PaginationNext, PaginationPrevious } from "@/components/ui/pagination"
import { Download, Search, ArrowUpDown, ArrowUp, ArrowDown } from "lucide-react"
import { toast } from "sonner"
import { cn } from "@/lib/utils"
import { exportSecureCSV, type CsvExportConfig } from "@/utils/csvSecurity"

export interface DataTableColumn<T> {
  key: keyof T
  header: string
  sortable?: boolean
  searchable?: boolean
  className?: string
  render?: (value: unknown, row: T) => React.ReactNode
  exportRender?: (value: unknown, row: T) => string | number
}

export interface DataTableConfig {
  searchPlaceholder?: string
  defaultSortField?: string
  defaultSortDirection?: 'asc' | 'desc'
  rowsPerPage?: number
  showSearch?: boolean
  showExport?: boolean
  showPagination?: boolean
  exportFilename?: string
}

interface DataTableProps<T> {
  data: T[]
  columns: DataTableColumn<T>[]
  title?: string
  isLoading?: boolean
  className?: string
  config?: DataTableConfig
}

type SortDirection = 'asc' | 'desc'

export function DataTable<T extends Record<string, unknown>>({
  data,
  columns,
  title,
  isLoading = false,
  className,
  config = {}
}: DataTableProps<T>) {
  const {
    searchPlaceholder = "Search...",
    defaultSortField = '',
    defaultSortDirection = 'asc',
    rowsPerPage = 10,
    showSearch = true,
    showExport = true,
    showPagination = true,
    exportFilename = 'data'
  } = config

  const [searchQuery, setSearchQuery] = useState<string>("")
  const [currentPage, setCurrentPage] = useState<number>(1)
  const [sortField, setSortField] = useState<string>(defaultSortField)
  const [sortDirection, setSortDirection] = useState<SortDirection>(defaultSortDirection)

  // Get searchable columns
  const searchableColumns = columns.filter(col => col.searchable !== false)

  // Handle sorting
  const handleSort = (field: string) => {
    if (sortField === field) {
      setSortDirection(sortDirection === 'asc' ? 'desc' : 'asc')
    } else {
      setSortField(field)
      setSortDirection('asc')
    }
    setCurrentPage(1) // Reset to first page when sorting
  }

  const getSortIcon = (field: string) => {
    const column = columns.find(col => col.key === field)
    if (!column?.sortable) return null
    
    if (sortField !== field) {
      return <ArrowUpDown className="h-4 w-4 ml-1 text-muted-foreground" />
    }
    return sortDirection === 'asc' 
      ? <ArrowUp className="h-4 w-4 ml-1 text-primary" />
      : <ArrowDown className="h-4 w-4 ml-1 text-primary" />
  }

  // Filter data based on search query with memoized intermediate results
  const filteredData = useMemo(() => {
    let filtered = data;
    // Apply search filter
    if (searchQuery.trim() && searchableColumns.length > 0) {
      const query = searchQuery.toLowerCase().trim();
      const queryTerms = query.split(/\s+/).filter(term => term.length > 0);
      // Only filter if we have valid search terms
      if (queryTerms.length > 0) {
        filtered = data.filter(row => 
          searchableColumns.some(col => {
            const value = String(row[col.key] || '').toLowerCase();
            // Match all terms (AND logic) with more precise matching
            return queryTerms.every(term => {
              // Use regex to match whole words or partials, but not just substrings
              const regex = new RegExp(`\\b${term.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}\\b`, 'i');
              return regex.test(value);
            });
          })
        );
      }
    }
    return filtered;
  }, [data, searchQuery, searchableColumns]);

  // Apply sorting to filtered data
  const filteredAndSortedData = useMemo(() => {
    const result = [...filteredData];
    // Apply sorting
    if (sortField) {
      result.sort((a, b) => {
        let aValue = a[sortField];
        let bValue = b[sortField];
        // Handle different data types
        if (typeof aValue === 'number' && typeof bValue === 'number') {
          return sortDirection === 'asc' ? aValue - bValue : bValue - aValue;
        } else {
          aValue = String(aValue).toLowerCase();
          bValue = String(bValue).toLowerCase();
          if (aValue < bValue) return sortDirection === 'asc' ? -1 : 1;
          if (aValue > bValue) return sortDirection === 'asc' ? 1 : -1;
          return 0;
        }
      });
    }
    return result;
  }, [filteredData, sortField, sortDirection]);

  // Calculate pagination with memoized page numbers to prevent recalculation
  const paginationData = useMemo(() => {
    const totalPages = Math.ceil(filteredAndSortedData.length / rowsPerPage);
    const startIndex = (currentPage - 1) * rowsPerPage;
    const endIndex = startIndex + rowsPerPage;
    const paginatedData = filteredAndSortedData.slice(startIndex, endIndex);
    
    // Pre-calculate page numbers to show
    const pageNumbers = [];
    if (totalPages <= 7) {
      // If 7 or fewer pages, show all
      for (let i = 1; i <= totalPages; i++) {
        pageNumbers.push(i);
      }
    } else {
      // Show first, last, current, and adjacent pages
      const pagesToShow = new Set([1, totalPages]);
      for (let i = Math.max(1, currentPage - 1); i <= Math.min(totalPages, currentPage + 1); i++) {
        pagesToShow.add(i);
      }
      pageNumbers.push(...Array.from(pagesToShow).sort((a, b) => a - b));
    }
    
    return {
      totalPages,
      startIndex,
      endIndex,
      paginatedData,
      pageNumbers
    };
  }, [filteredAndSortedData, rowsPerPage, currentPage]);

  // Use the memoized pagination data
  const { totalPages, startIndex, endIndex, paginatedData, pageNumbers } = paginationData;

  // Handle page change
  const handlePageChange = (page: number) => {
    if (page >= 1 && page <= totalPages) {
      setCurrentPage(page)
    }
  }

  // Handle CSV export with security
  const handleExport = async () => {
    if (!filteredAndSortedData.length) {
      toast.error("No data to export")
      return
    }

    try {
      const headers = columns.map(col => col.header)
      const csvData = filteredAndSortedData.map(row => 
        columns.map(col => {
          const value = row[col.key]
          if (col.exportRender) {
            return col.exportRender(value, row)
          }
          return value
        })
      )

      const config: CsvExportConfig = {
        filename: exportFilename,
        headers,
        preventInjection: true
      }

      await exportSecureCSV(csvData, config)
      toast.success("Data exported successfully")
    } catch (error) {
      console.error('CSV export failed:', error)
      toast.error("Failed to export data")
    }
  }

  if (isLoading) {
    return (
      <Card className={cn("w-full", className)}>
        <CardContent className="p-6">
          <div className="flex items-center justify-center h-64">
            <div className="animate-pulse text-muted-foreground">Loading data...</div>
          </div>
        </CardContent>
      </Card>
    )
  }

  return (
    <Card className={cn("w-full", className)}>
      {(title || showSearch || showExport) && (
        <CardHeader className="pb-4">
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
            {title && <CardTitle className="text-lg font-semibold">{title}</CardTitle>}
            {(showSearch || showExport) && (
              <div className="flex flex-col sm:flex-row gap-2 w-full sm:w-auto">
                {showSearch && (
                  <div className="relative">
                    <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                    <Input
                      placeholder={searchPlaceholder}
                      value={searchQuery}
                      onChange={(e) => {
                        setSearchQuery(e.target.value)
                        setCurrentPage(1) // Reset to first page when searching
                      }}
                      className="pl-10 w-full sm:w-80"
                    />
                  </div>
                )}
                {showExport && (
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={handleExport}
                    disabled={!filteredAndSortedData.length}
                    className="whitespace-nowrap"
                  >
                    <Download className="h-4 w-4 mr-2" />
                    Export CSV
                  </Button>
                )}
              </div>
            )}
          </div>
        </CardHeader>
      )}
      
      <CardContent className="p-0">
        {filteredAndSortedData.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-12 text-center">
            <div className="text-muted-foreground mb-2">
              {searchQuery ? "No results found matching your search" : "No data available"}
            </div>
            {searchQuery && (
              <Button 
                variant="outline" 
                size="sm"
                onClick={() => {
                  setSearchQuery("")
                  setCurrentPage(1)
                }}
              >
                Clear search
              </Button>
            )}
          </div>
        ) : (
          <>
            <div className="relative w-full overflow-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    {columns.map((column) => (
                      <TableHead 
                        key={String(column.key)}
                        className={cn(
                          "text-center",
                          column.sortable !== false ? "cursor-pointer hover:bg-muted/50 select-none" : "",
                          column.className
                        )}
                        onClick={() => column.sortable !== false ? handleSort(String(column.key)) : undefined}
                      >
                        <div className="flex items-center justify-center">
                          {column.header}
                          {getSortIcon(String(column.key))}
                        </div>
                      </TableHead>
                    ))}
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {paginatedData.map((row, index) => (
                    <TableRow key={index} className="hover:bg-muted/50">
                      {columns.map((column) => (
                        <TableCell 
                          key={String(column.key)} 
                          className={cn(
                            "text-center",
                            column.className
                          )}
                        >
                          {column.render 
                            ? column.render(row[column.key], row)
                            : String(row[column.key])
                          }
                        </TableCell>
                      ))}
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>

            {/* Pagination */}
            {showPagination && totalPages > 1 && (
              <div className="flex items-center justify-between px-6 py-4 border-t">
                <div className="text-sm text-muted-foreground">
                  Showing {startIndex + 1} to {Math.min(endIndex, filteredAndSortedData.length)} of {filteredAndSortedData.length} entries
                  {searchQuery && ` (filtered from ${data.length} total)`}
                </div>
                <Pagination>
                  <PaginationContent>
                    <PaginationItem>
                      <PaginationPrevious 
                        onClick={() => handlePageChange(currentPage - 1)}
                        className={cn(
                          "cursor-pointer",
                          currentPage === 1 && "pointer-events-none opacity-50"
                        )}
                      />
                    </PaginationItem>
                    
                    {/* Page numbers */}
                    {pageNumbers.map((page, index, array) => {
                      // Add ellipsis if there's a gap
                      const showEllipsis = index > 0 && page > array[index - 1] + 1
                      return (
                        <PaginationItem key={page}>
                          {showEllipsis && (
                            <span className="px-3 py-2 text-muted-foreground">...</span>
                          )}
                          <PaginationLink
                            onClick={() => handlePageChange(page)}
                            isActive={currentPage === page}
                            className="cursor-pointer"
                          >
                            {page}
                          </PaginationLink>
                        </PaginationItem>
                      )
                    })}
                    
                    <PaginationItem>
                      <PaginationNext 
                        onClick={() => handlePageChange(currentPage + 1)}
                        className={cn(
                          "cursor-pointer",
                          currentPage === totalPages && "pointer-events-none opacity-50"
                        )}
                      />
                    </PaginationItem>
                  </PaginationContent>
                </Pagination>
              </div>
            )}
          </>
        )}
      </CardContent>
    </Card>
  )
}

export default DataTable 