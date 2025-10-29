import PropTypes from 'prop-types';

import Box from '@mui/material/Box';
import TablePagination from '@mui/material/TablePagination';
// ----------------------------------------------------------------------

export default function TablePaginationCustom({
  rowsPerPageOptions = [5, 10, 25, 50, 100, 200],
  sx,
  ...other
}) {
  return (
    <Box sx={{ position: 'relative', height: 40, overflow: 'hidden', ...sx }}>
      <TablePagination
        labelRowsPerPage="Per page"
        rowsPerPageOptions={rowsPerPageOptions}
        component="div"
        {...other}
        sx={{
          my: -1.5,
          borderTopColor: 'transparent',
        }}
      />
    </Box>
  );
}

TablePaginationCustom.propTypes = {
  rowsPerPageOptions: PropTypes.arrayOf(PropTypes.number),
  sx: PropTypes.object,
};
