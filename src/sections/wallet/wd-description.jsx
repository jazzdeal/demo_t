import { useMemo } from 'react';

import { Stack, Typography } from '@mui/material';

import { isValidJSON } from 'src/utils/function';

import { useLocales } from 'src/locales';

export default function WDDescription({ formName, formDescription }) {
  const { currentLang } = useLocales();

  const formNameDesInfo = useMemo(()=> {
    let formNameInfo = {};
    let formDescriptionInfo = {};
  
    if (isValidJSON(formName)) {
      const parsedFormName = JSON.parse(formName);
      formNameInfo = {...parsedFormName};
    } else {
      formNameInfo.en = formName;
    }
  
    if (isValidJSON(formDescription)) {
      const parsedFormDescription = JSON.parse(formDescription);
      formDescriptionInfo = {...parsedFormDescription};
    } else {
      formDescriptionInfo.en = formDescription;
    }
    return { 
      name: formNameInfo?.[currentLang?.value]?.length > 0 ? formNameInfo?.[currentLang?.value] : formNameInfo?.en ?? "" , 
      description: formDescriptionInfo?.[currentLang?.value]?.length > 0 ? formDescriptionInfo?.[currentLang?.value] : formDescriptionInfo?.en ?? ""
    }
  
  }, [formName, formDescription, currentLang])

  return (
    <Stack spacing={2}>
      <Typography variant="h6" color="text.primary">
        {formNameDesInfo.name}
      </Typography>

      {formDescription && (
        <Typography variant="subtitle2" sx={{ color: 'text.secondary', mb: 2 }}>
          {formNameDesInfo.description}
        </Typography>
      )}
    </Stack>
  );
} 