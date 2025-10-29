import PropTypes from 'prop-types';

import Box from '@mui/material/Box';

import EmptyContent from '../empty-content';

// ----------------------------------------------------------------------

export default function TableNoData({ notFound, isFullScreen, sx }) {
  return (
    <Box>
      {notFound ? (
        <Box>
          <EmptyContent
            filled
            isFullScreen={isFullScreen}
            title="No Data"
            sx={{
              py: 10,
              ...sx,
            }}
          />
        </Box>
      ) : (
        <Box sx={{ p: 0 }} />
      )}
    </Box>
  );
}

TableNoData.propTypes = {
  notFound: PropTypes.bool,
  sx: PropTypes.object,
};
