import PropTypes from 'prop-types';

import Box from '@mui/material/Box';
import Dialog from '@mui/material/Dialog';
import Button from '@mui/material/Button';
import Typography from '@mui/material/Typography';
import DialogTitle from '@mui/material/DialogTitle';
import DialogContent from '@mui/material/DialogContent';
import DialogActions from '@mui/material/DialogActions';

import { getAPIUrl } from 'src/config';
import { useTranslate } from 'src/locales';


export function BankingPspLinkDialog({ open, onClose, pspLink }) {
  const { t } = useTranslate();

  return (
    <Dialog open={open} onClose={onClose} maxWidth="sm" fullWidth>
      <DialogTitle>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
          {pspLink?.avatar && (
            <img
              src={
                pspLink?.avatar
                  ? pspLink?.avatar?.includes('http')
                    ? pspLink?.avatar
                    : `${getAPIUrl()}/${pspLink?.avatar}`
                  : null
              }
              alt={pspLink.name}
              style={{ width: '40px', height: '40px', objectFit: 'contain' }}
            />
          )}
          <Typography variant="h6">{pspLink?.name || t('Payment Provider')}</Typography>
        </Box>
      </DialogTitle>

      <DialogContent>
        <Typography variant="body1" sx={{ mt: 2 }}>
          {pspLink?.description || t('No description available')}
        </Typography>
      </DialogContent>

      <DialogActions>
        <Button onClick={onClose} variant="contained">
          {t('Close')}
        </Button>
      </DialogActions>
    </Dialog>
  );
}

BankingPspLinkDialog.propTypes = {
  open: PropTypes.bool,
  onClose: PropTypes.func,
  pspLink: PropTypes.shape({
    name: PropTypes.string,
    description: PropTypes.string,
    avatar: PropTypes.string,
  }),
};
