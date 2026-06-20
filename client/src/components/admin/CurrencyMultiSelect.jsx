import { useState, useRef } from 'react';
import {
  Box, Chip, Typography, Button, CircularProgress, Popover,
  FormControl, InputLabel, List, ListItemButton,
} from '@mui/material';
import { ChevronDown, X, RefreshCw } from 'lucide-react';
import { BILLING_CURRENCY_OPTIONS, getCurrencySymbol } from '../../utils/currencies';
import { colors, glassInput } from '../../theme/glassStyles';

const formatRate = (base, code, taux) => {
  if (!taux || Number(taux) <= 0 || code === base) return null;
  return `≈ ${(1 / Number(taux)).toLocaleString('fr-FR', { maximumFractionDigits: 2 })} ${base} / ${code}`;
};

const CurrencyMultiSelect = ({
  baseDevise = 'MAD',
  activeCodes = [],
  devises = [],
  onChange,
  onRefreshRates,
  ratesLoading = false,
}) => {
  const [open, setOpen] = useState(false);
  const anchorRef = useRef(null);
  const selectable = activeCodes.filter((c) => c !== baseDevise);
  const getTaux = (code) => devises.find((d) => d.code === code)?.taux;

  const toggleCurrency = (code) => {
    if (code === baseDevise) return;
    const next = selectable.includes(code)
      ? selectable.filter((c) => c !== code)
      : [...selectable, code];
    onChange(next);
  };

  const removeCurrency = (e, code) => {
    e.stopPropagation();
    onChange(selectable.filter((c) => c !== code));
  };

  return (
    <FormControl fullWidth variant="outlined" ref={anchorRef}>
      <InputLabel shrink sx={{ bgcolor: 'transparent' }}>
        Devises actives pour facturation
      </InputLabel>
      <Box
        onClick={() => setOpen(true)}
        sx={{
          ...glassInput,
          mt: 0.5,
          border: '1px solid rgba(148, 163, 184, 0.45)',
          borderRadius: '12px',
          minHeight: 56,
          px: 1.5,
          py: 1.25,
          pt: 2,
          display: 'flex',
          flexWrap: 'wrap',
          alignItems: 'center',
          gap: 0.75,
          cursor: 'pointer',
          bgcolor: 'rgba(255, 255, 255, 0.5)',
          transition: 'border-color 0.2s ease',
          '&:hover': { borderColor: 'rgba(20, 184, 166, 0.5)' },
        }}
      >
        {selectable.map((code) => (
          <Chip
            key={code}
            size="small"
            label={`${code} (${getCurrencySymbol(code)})`}
            onDelete={(e) => removeCurrency(e, code)}
            deleteIcon={<X size={14} />}
            onClick={(e) => e.stopPropagation()}
            sx={{ fontWeight: 600, bgcolor: 'rgba(255,255,255,0.9)' }}
          />
        ))}
        <Typography
          sx={{
            fontSize: 14,
            color: colors.textLight,
            flex: 1,
            minWidth: 80,
          }}
        >
          {selectable.length ? 'Ajouter...' : 'Ajouter une devise...'}
        </Typography>
        <ChevronDown size={18} color={colors.textMuted} style={{ flexShrink: 0 }} />
      </Box>

      <Popover
        open={open}
        anchorEl={anchorRef.current}
        onClose={() => setOpen(false)}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'left' }}
        transformOrigin={{ vertical: 'top', horizontal: 'left' }}
        disableScrollLock
        slotProps={{
          paper: {
            sx: {
              width: anchorRef.current?.offsetWidth || 360,
              mt: 0.75,
              borderRadius: '14px',
              overflow: 'hidden',
              boxShadow: '0 12px 40px rgba(15, 23, 42, 0.14)',
              border: '1px solid rgba(255,255,255,0.85)',
              bgcolor: 'rgba(255,255,255,0.98)',
              backdropFilter: 'blur(16px)',
            },
          },
        }}
      >
        <Box
          sx={{
            px: 1.5,
            py: 1,
            display: 'flex',
            justifyContent: 'flex-end',
            borderBottom: '1px solid rgba(148, 163, 184, 0.15)',
          }}
        >
          <Button
            size="small"
            variant="text"
            onClick={onRefreshRates}
            disabled={ratesLoading}
            startIcon={ratesLoading ? <CircularProgress size={13} /> : <RefreshCw size={14} />}
            sx={{ color: colors.teal, fontWeight: 600, fontSize: 12 }}
          >
            Actualiser les taux
          </Button>
        </Box>

        <List dense disablePadding sx={{ maxHeight: 280, overflow: 'auto', py: 0.5 }}>
          {BILLING_CURRENCY_OPTIONS.map((code) => {
            const selected = selectable.includes(code);
            const isBase = code === baseDevise;
            const rateLabel = formatRate(baseDevise, code, getTaux(code));

            return (
              <ListItemButton
                key={code}
                selected={selected}
                disabled={isBase}
                onClick={() => toggleCurrency(code)}
                sx={{
                  py: 1.25,
                  px: 2,
                  opacity: isBase ? 0.5 : 1,
                  '&.Mui-selected': { bgcolor: colors.tealLight },
                  '&.Mui-selected:hover': { bgcolor: colors.tealLight },
                }}
              >
                <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', width: '100%', gap: 2 }}>
                  <Box>
                    <Typography sx={{ fontSize: 14, fontWeight: selected ? 600 : 500, color: colors.text }}>
                      {code} ({getCurrencySymbol(code)})
                    </Typography>
                    {isBase && (
                      <Typography sx={{ fontSize: 11, color: colors.textMuted }}>
                        Devise par défaut
                      </Typography>
                    )}
                  </Box>
                  {rateLabel && (
                    <Typography sx={{ fontSize: 12, fontWeight: 600, color: colors.teal, whiteSpace: 'nowrap' }}>
                      {rateLabel}
                    </Typography>
                  )}
                </Box>
              </ListItemButton>
            );
          })}
        </List>
      </Popover>
    </FormControl>
  );
};

export default CurrencyMultiSelect;
