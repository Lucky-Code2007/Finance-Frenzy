import React from 'react';
import {Text, StyleSheet} from 'react-native';
import {EducationalTooltip} from './EducationalTooltip';

interface InfoIconProps {
  title: string;
  content: string;
}

export const InfoIcon: React.FC<InfoIconProps> = ({title, content}) => {
  return (
    <EducationalTooltip
      title={title}
      content={content}
      trigger={<Text style={styles.icon}>ℹ️</Text>}
    />
  );
};

const styles = StyleSheet.create({
  icon: {
    fontSize: 16,
    marginLeft: 4,
  },
});

