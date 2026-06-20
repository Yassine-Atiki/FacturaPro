import { Button } from '@mui/material';

const ModalActions = ({
  onCancel,
  onConfirm,
  confirmLabel = 'Enregistrer',
  cancelLabel = 'Annuler',
  confirmColor,
  loading = false,
  confirmType = 'button',
  formId,
}) => (
  <>
    <Button variant="outlined" onClick={onCancel} disabled={loading} sx={{ minWidth: 108, borderRadius: '12px' }}>
      {cancelLabel}
    </Button>
    <Button
      variant="contained"
      color={confirmColor}
      onClick={onConfirm}
      type={confirmType}
      form={formId}
      disabled={loading}
      sx={{ minWidth: 128, borderRadius: '12px' }}
    >
      {confirmLabel}
    </Button>
  </>
);

export default ModalActions;
