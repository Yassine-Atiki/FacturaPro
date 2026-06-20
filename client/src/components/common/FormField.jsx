import { TextField, FormControl, InputLabel, Select, InputAdornment, Box, Typography } from '@mui/material';
import { colors } from '../../theme/glassStyles';

const fieldSx = {
  '& .MuiInputLabel-root': { fontSize: 13, fontWeight: 500 },
  '& .MuiOutlinedInput-input': { fontSize: 14 },
};

export const dateFieldProps = {
  fullWidth: true,
  type: 'date',
  slotProps: { inputLabel: { shrink: true } },
  sx: {
    ...fieldSx,
    '& input[type="date"]:invalid::-webkit-datetime-edit': { color: 'transparent' },
    '& input[type="date"]:focus::-webkit-datetime-edit': { color: 'inherit' },
  },
};

export const FormSection = ({ title, children }) => (
  <Box>
    {title && (
      <Typography
        sx={{
          fontSize: 11,
          fontWeight: 700,
          color: colors.textLight,
          letterSpacing: '0.08em',
          textTransform: 'uppercase',
          mb: 1.5,
        }}
      >
        {title}
      </Typography>
    )}
    <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>{children}</Box>
  </Box>
);

export const FormTextField = ({ icon: Icon, endAdornment, slotProps, sx, ...props }) => (
  <TextField
    fullWidth
    slotProps={{
      inputLabel: { shrink: props.type === 'date' ? true : undefined, ...slotProps?.inputLabel },
      input: {
        startAdornment: Icon ? (
          <InputAdornment position="start">
            <Icon size={18} color={colors.textLight} strokeWidth={2} />
          </InputAdornment>
        ) : undefined,
        endAdornment: endAdornment ? (
          <InputAdornment position="end">
            <Typography sx={{ fontSize: 13, fontWeight: 600, color: colors.textLight }}>{endAdornment}</Typography>
          </InputAdornment>
        ) : undefined,
        ...slotProps?.input,
      },
      ...slotProps,
    }}
    sx={{ ...fieldSx, ...sx }}
    {...props}
  />
);

export const FormSelect = ({ label, icon: Icon, children, slotProps, sx, ...props }) => (
  <FormControl fullWidth sx={{ ...fieldSx, ...sx }}>
    <InputLabel>{label}</InputLabel>
    <Select
      label={label}
      slotProps={{
        input: Icon ? {
          startAdornment: (
            <InputAdornment position="start" sx={{ ml: 0.5, mr: -0.5 }}>
              <Icon size={18} color={colors.textLight} strokeWidth={2} />
            </InputAdornment>
          ),
        } : undefined,
        ...slotProps,
      }}
      {...props}
    >
      {children}
    </Select>
  </FormControl>
);

export const FormInfoBanner = ({ title, subtitle }) => (
  <Box
    sx={{
      p: 2,
      borderRadius: '14px',
      bgcolor: colors.tealLight,
      border: '1px solid rgba(20, 184, 166, 0.18)',
      mb: 0.5,
    }}
  >
    <Typography sx={{ fontWeight: 700, fontSize: 15, color: colors.teal, letterSpacing: '-0.02em' }}>
      {title}
    </Typography>
    {subtitle && (
      <Typography sx={{ fontSize: 13, color: colors.textMuted, mt: 0.25 }}>{subtitle}</Typography>
    )}
  </Box>
);
