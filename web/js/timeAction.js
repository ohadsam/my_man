// Optional "a different action in the morning / evening" per person. Pure: the same rule as ActionLogic.kt on the phone.
import { availableActions } from './model.js';
/** Morning = 05:00-11:59, evening = 18:00-04:59, the rest of the day = the usual action. An action the person cannot do is ignored. */
export function actionAt(person, date = new Date()) {
  const h = date.getHours(); const wanted = h >= 5 && h < 12 ? person.morning : h >= 18 || h < 5 ? person.evening : '';
  return wanted && availableActions(person).includes(wanted) ? wanted : person.action;
}
