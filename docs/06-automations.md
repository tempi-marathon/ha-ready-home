# 6. Automations

## Notify when something expires

```yaml
alias: Ready Home item expired
triggers:
  - trigger: event
    event_type: ready_home_item_expired
actions:
  - action: notify.persistent_notification
    data:
      title: Inventory expired
      message: >-
        {{ trigger.event.data.item.name }}
        ({{ trigger.event.data.item.location or "no location" }})
        has expired.
```

## Notify when something is expiring soon

Fires for both the urgent window and the wider expiring window (`trigger.event.data.bucket` is always `"expiring"`).

```yaml
alias: Ready Home item expiring
triggers:
  - trigger: event
    event_type: ready_home_item_expiring
actions:
  - action: notify.persistent_notification
    data:
      title: Inventory expiring soon
      message: >-
        {{ trigger.event.data.item.name }} expires
        {{ trigger.event.data.item.expiry_date }}.
        Qty {{ trigger.event.data.item.quantity }}
        {{ trigger.event.data.item.unit }}.
```

## Add low-stock items to a todo list

Prefer **Configure → Restock** (todo entity + optional auto-push) or `ready_home.push_restock_list`. Manual automation still works:

```yaml
alias: Ready Home low stock to shopping list
triggers:
  - trigger: event
    event_type: ready_home_item_low_stock
actions:
  - action: todo.add_item
    target:
      entity_id: todo.shopping_list
    data:
      item: >-
        Restock {{ trigger.event.data.item.name }}
        ({{ trigger.event.data.item.quantity }}/{{ trigger.event.data.item.desired_quantity }})
```

## Notify when low stock is cleared

```yaml
alias: Ready Home low stock cleared
triggers:
  - trigger: event
    event_type: ready_home_item_low_stock_cleared
actions:
  - action: notify.persistent_notification
    data:
      title: Restocked
      message: "{{ trigger.event.data.item.name }} is no longer low stock."
```

## Several households

Events from every household use the same event types. Use `trigger.event.data.household` (name) or `config_entry_id` to tell them apart, for example to notify about the cabin only:

```yaml
alias: Cabin supplies running low
triggers:
  - trigger: event
    event_type: ready_home_item_low_stock
    event_data:
      household: Cabin
actions:
  - action: notify.mobile_app_phone
    data:
      message: "{{ trigger.event.data.item.name }} is low at the {{ trigger.event.data.household }}."
```

Or mention the household in a shared notification: `[{{ trigger.event.data.household }}] {{ trigger.event.data.item.name }} expires`.

With two or more households, every Ready Home action must name its household with `config_entry_id`; otherwise it fails with an error instead of guessing (see [4. Actions](04-actions.md#several-households)). The logbook adds the household name to Ready Home entries only when more than one household is loaded.

```yaml
actions:
  - action: ready_home.push_restock_list
    data:
      config_entry_id: 01J8EXAMPLEENTRYID   # the Cabin household
```

## When anything needs attention (problem sensor)

Use the binary sensor for a single “something is wrong” trigger. The entity ids in these examples belong to the first household; every other household has its own, with its name in the id (for the cabin: `binary_sensor.ready_home_cabin_needs_attention`). Look up the real ids under **Settings → Devices & services → Entities**, and repeat the automation per household you want to follow.

```yaml
alias: Ready Home needs attention
triggers:
  - trigger: state
    entity_id: binary_sensor.ready_home_needs_attention
    to: "on"
actions:
  - action: notify.persistent_notification
    data:
      title: Ready Home needs attention
      message: >-
        {{ state_attr('binary_sensor.ready_home_needs_attention', 'cause') }}
```

## Notify with the expired list from the sensor

Again the first household's sensor; use the cabin's own sensor (for example `sensor.ready_home_cabin_expired_items`) for another household.

```yaml
alias: Ready Home daily expired digest
triggers:
  - trigger: time
    at: "09:00:00"
conditions:
  - condition: numeric_state
    entity_id: sensor.ready_home_expired_items
    above: 0
actions:
  - action: notify.persistent_notification
    data:
      title: Expired inventory
      message: >-
        {{ state_attr('sensor.ready_home_expired_items', 'items')
           | map(attribute='name') | list | join(', ') }}
```

## Expiring / low-stock lists via `list_items`

Useful in scripts when you want a fresh filtered list (see also [4. Actions](04-actions.md)).

```yaml
alias: Ready Home shopping from low stock
sequence:
  - action: ready_home.list_items
    data:
      status: low_stock
    response_variable: low
  - repeat:
      for_each: "{{ low.items }}"
      sequence:
        - action: todo.add_item
          target:
            entity_id: todo.shopping_list
          data:
            item: "Restock {{ repeat.item.name }}"
```

The same action accepts `status: expired`, `expiring`, or `ok`.

## Forward Ready Home notifications to your phone

Ready Home's in-app notifications (the bell in the panel) fire one event, `ready_home_notification_created`, when a notification appears or is raised again. This automation sends the warnings to a phone with the Home Assistant app; change `notify.mobile_app_my_phone` to your own phone's notify action.

```yaml
alias: Forward Ready Home warnings to my phone
triggers:
  - trigger: event
    event_type: ready_home_notification_created
    event_data:
      severity: warning
actions:
  - action: notify.mobile_app_my_phone
    data:
      title: >-
        Ready Home{% if trigger.event.data.household %} · {{ trigger.event.data.household }}{% endif %}
      message: >-
        {{ trigger.event.data.type }}{% if trigger.event.data.count is defined %}: {{ trigger.event.data.count }}{% endif %}
```

- `type` is one of `stock_expired`, `stock_expiring`, `stock_low`, `readiness_low` (and `whats_new` or `migration_note` for system notifications). `count` is only present for `stock_expired`, `stock_expiring` and `stock_low`; `readiness_low` and the system notifications have none. Swap the `message` for your own wording, for example with a `choose` on `trigger.event.data.type`.
- Drop the `severity` line to hear about everything, or use `severity: info` for the quieter ones such as low stock.
- The event only fires when a notification appears or gets worse, so you are not notified every day about the same expired item. See [5. Sensors and events](05-sensors-and-events.md#notification-event) for what makes it fire.
- The event never contains item names. To list the items in the message, call `ready_home.list_items` in the same automation.

---

**Previous:** [5. Sensors and events](05-sensors-and-events.md) · **Next:** [7. Readiness math](07-readiness.md)
