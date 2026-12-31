package com.ohadsam.myman

import android.appwidget.AppWidgetManager
import android.content.Context
import android.content.Intent
import android.widget.RemoteViews
import android.widget.RemoteViewsService

class StackService : RemoteViewsService() {
    override fun onGetViewFactory(intent: Intent): RemoteViewsFactory =
        Factory(applicationContext, intent.getIntExtra(AppWidgetManager.EXTRA_APPWIDGET_ID, AppWidgetManager.INVALID_APPWIDGET_ID))

    private class Factory(private val ctx: Context, private val widgetId: Int) : RemoteViewsFactory {
        private var people: List<Person> = emptyList()
        private var counts: Map<String, Counts> = emptyMap()
        override fun onCreate() {}
        override fun onDestroy() {}
        override fun onDataSetChanged() {
            val state = StateParser.parse(SecureStore(ctx).load())
            people = ActionLogic.stackPeople(state.people, StackWidget.group(ctx, widgetId)); counts = Indicators.snapshot(ctx, state.people)
        }
        override fun getCount() = people.size
        override fun getViewTypeCount() = 1
        override fun hasStableIds() = false
        override fun getItemId(position: Int) = position.toLong()
        override fun getLoadingView(): RemoteViews? = null
        override fun getViewAt(position: Int): RemoteViews {
            val p = people.getOrNull(position) ?: return RemoteViews(ctx.packageName, R.layout.widget_stack_item)
            val c = counts[p.id]; val action = ActionLogic.actionNow(p)
            return RemoteViews(ctx.packageName, R.layout.widget_stack_item).apply {
                setTextViewText(R.id.st_name, p.name); setTextViewText(R.id.st_action, ActionLabels.label(ctx, action) + (c?.let { "  " + ActionLabels.counts(it) } ?: ""))
                AvatarBitmaps.face(ctx, p, IndicatorLogic.faceFor(c?.total ?: 0, p.quiet), 144)?.let { setImageViewBitmap(R.id.st_face, it) }
                setContentDescription(R.id.st_card, p.name + ": " + ActionLabels.label(ctx, action) + (c?.let { ". " + ActionLabels.countsSpoken(ctx, it) } ?: ""))
                setOnClickFillInIntent(R.id.st_card, Intent().putExtra(ActionActivity.EXTRA_OP, "run").putExtra(ActionActivity.EXTRA_ID, p.id))
            }
        }
    }
}
