import { Alert, Platform } from 'react-native';

/**
 * Ja/Nein-Rückfrage, die sowohl im Web als auch auf dem Handy funktioniert.
 * React Natives Alert.alert reagiert im Browser nicht zuverlässig, deshalb
 * nutzen wir dort das eingebaute window.confirm.
 *
 * @returns true, wenn bestätigt wurde.
 */
export function confirmAction(title: string, message: string): Promise<boolean> {
  if (Platform.OS === 'web') {
    // eslint-disable-next-line no-alert
    const ok = typeof window !== 'undefined' && window.confirm(`${title}\n\n${message}`);
    return Promise.resolve(!!ok);
  }

  return new Promise((resolve) => {
    Alert.alert(title, message, [
      { text: 'Abbrechen', style: 'cancel', onPress: () => resolve(false) },
      { text: 'OK', style: 'destructive', onPress: () => resolve(true) },
    ]);
  });
}
