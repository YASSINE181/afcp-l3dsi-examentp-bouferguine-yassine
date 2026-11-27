import { BottomTabScreenProps } from '@react-navigation/bottom-tabs';
import { CompositeScreenProps } from '@react-navigation/native';

export type RootTabParamList = {
  Liste: undefined;
  Scan: undefined;
  Fiche: { code?: string } | undefined;
};

export type ListeScreenProps = BottomTabScreenProps<RootTabParamList, 'Liste'>;
export type ScanScreenProps = BottomTabScreenProps<RootTabParamList, 'Scan'>;
export type FicheScreenProps = BottomTabScreenProps<RootTabParamList, 'Fiche'>;
