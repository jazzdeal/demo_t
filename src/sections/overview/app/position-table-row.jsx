import TableRow from '@mui/material/TableRow';
import TableCell from '@mui/material/TableCell';

export default function PositionTableRow({
  row,
  onEdit,
  onCopy,
  onClose,
  tableColumn,
  isCloseLoading,
}) {
  return (
    <TableRow hover>
      {tableColumn?.filter((item)=> item.enabled !== false)?.map((column, index) => (
        <TableCell sx={{ whiteSpace: 'nowrap', py: 1 }} key={row.id + index}>
          {column?.render ? column?.render(row, onEdit, onCopy, onClose, isCloseLoading) : row[column?.id]}
        </TableCell>
      ))}
    </TableRow>
  );
}
