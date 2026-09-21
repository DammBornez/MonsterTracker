import { View } from 'react-native';
import styles from '../styles';

type Props = {
  value: number;
  max: number;
  color: string;
};

function ProgressBar({ value, max, color }: Props) {
  const percentage = Math.min(100, Math.max(0, (value / max) * 100));

  return (
    <View style={styles.progressBar.track}>
      <View style={[styles.progressBar.fill, { width: `${percentage}%`, backgroundColor: color }]} />
    </View>
  );
}

export default ProgressBar;