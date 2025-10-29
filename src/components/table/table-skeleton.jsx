import Stack from '@mui/material/Stack';
import Skeleton from '@mui/material/Skeleton';
import TableRow from '@mui/material/TableRow';
import TableCell from '@mui/material/TableCell';

export default function TableSkeleton({ rowCount, cellCount, ...other }) {
  return [...new Array(rowCount ?? 0).keys()]?.map((rowItem) => (
    <TableRow key={rowItem} {...other}>
      {[...new Array(cellCount ?? 0).keys()]?.map((cellItem) => (
        <TableCell key={cellItem}>
          <Stack spacing={1} direction="row" alignItems="center" py={0.8}>
            <Skeleton sx={{ width: 1, height: 15 }} />
          </Stack>
        </TableCell>
      ))}
    </TableRow>
  ));
}
