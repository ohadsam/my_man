package com.ohadsam.myman

/** Pure rules for "a different action at different times of day" (set per person in the app; unset = the usual action). */
object ActionLogic {
    /** Morning is 05:00-11:59, evening is 18:00-04:59; the rest of the day is the usual action. An action the person cannot do (no phone/e-mail) is ignored. */
    fun actionAt(p: Person, hour: Int): String {
        val wanted = when (hour) { in 5..11 -> p.morning; in 18..23, in 0..4 -> p.evening; else -> "" }
        return if (wanted.isNotEmpty() && wanted in ActionLinks.available(p)) wanted else p.action
    }
    /** Who a stack widget shows: everyone or one folder, in the saved order, at most [max] so the widget stays light. */
    fun stackPeople(people: List<Person>, groupId: String, max: Int = 20): List<Person> = (if (groupId.isEmpty()) people else people.filter { it.group == groupId }).take(max)

    fun actionNow(p: Person): String = actionAt(p, java.util.Calendar.getInstance().get(java.util.Calendar.HOUR_OF_DAY))
}
