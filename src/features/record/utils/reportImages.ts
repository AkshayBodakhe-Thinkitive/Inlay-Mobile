import type { ImageSourcePropType } from 'react-native';

/** The bundled sample pages for each report, until the real reports arrive from the EHR. */
export const REPORT_IMAGES: Record<string, ImageSourcePropType[]> = {
  'ct-chest-2024-09-24': [
    require('../../../../assets/images/reports/ct-chest-report.jpg'),
    require('../../../../assets/images/reports/ct-chest-1.jpg'),
    require('../../../../assets/images/reports/ct-chest-2.jpg'),
    require('../../../../assets/images/reports/ct-chest-3.jpg'),
  ],
};
