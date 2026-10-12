import { Pressable, ScrollView, Text, View } from 'react-native';
import sharedStyles from '../styles';

const styles = sharedStyles.filterChips;

type Props = {
    options: string[],
    selected: string,
    onSelect: (option: string) => void,
    horizontalPadding?: number,
}

function FilterChips({ options, selected, onSelect, horizontalPadding = 20 }: Props) {
    return (
        <View>
            <ScrollView
                horizontal
                showsHorizontalScrollIndicator={false}
                contentContainerStyle={[styles.content, { paddingHorizontal: horizontalPadding }]}>
                {options.map(option => (
                    <Pressable
                        key={option}
                        onPress={() => onSelect(option)}
                        style={[styles.chip, option === selected && styles.chipActive]}>
                        <Text style={[styles.chipText, option === selected && styles.chipTextActive]}>
                            {option}
                        </Text>
                    </Pressable>
                ))}
            </ScrollView>
        </View>
    );
}

export default FilterChips;
