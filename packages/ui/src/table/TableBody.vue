<script setup lang="ts">
/* eslint-disable vue/require-default-prop, vue/no-required-prop-with-default -- internal renderer preserves absent callback and VNode semantics. */
import { IconChevronRight, IconTreeTriangleRight } from '@aifuxi/semi-icons-vue';
import { Checkbox, type CheckboxChangeEvent } from '../checkbox';
import { activateButtonOnKey } from '../_utils/activate-button-on-key';
import { useActionLabels } from '../locale/use-action-labels';
import { Radio, type RadioChangeEvent } from '../radio';
import {
  computed,
  h,
  isVNode,
  shallowRef,
  type Component,
  type CSSProperties,
  type StyleValue,
  type VNodeChild,
} from 'vue';

import TableCell from './TableCell.vue';
import TableNodeRenderer from './TableNodeRenderer';
import type { FlatTableRecord, NormalizedTableColumn } from './table-utils';
import type { VirtualTableRow } from './useTableVirtualization';
import type {
  TableColumn,
  TableDirection,
  TableExpandedRowRenderResult,
  TableFixed,
  TableRowAttributes,
  TableRowKey,
  TableRowSelection,
} from './types';

interface Props {
  clickGroupedRowToExpand?: boolean | undefined;
  columns: NormalizedTableColumn<Record<string, unknown>>[];
  componentCell?: Component | string | undefined;
  componentRow?: Component | string | undefined;
  componentWrapper?: Component | string | undefined;
  direction: TableDirection;
  expandedInnerWidth?: number | undefined;
  expandedKeys: ReadonlySet<TableRowKey>;
  expandIcon?: boolean | VNodeChild | ((expanded?: boolean) => VNodeChild) | undefined;
  expandedRowRender?:
    | ((
        record?: Record<string, unknown>,
        index?: number,
        expanded?: boolean,
      ) => TableExpandedRowRenderResult)
    | undefined;
  expandRowByClick?: boolean | undefined;
  fixedOffsets: ReadonlyMap<TableRowKey, { side: 'left' | 'right'; value: number; edge: boolean }>;
  halfSelectedKeys: ReadonlySet<TableRowKey>;
  hideExpandedColumn: boolean;
  indentSize: number;
  keepDOM?: boolean | undefined;
  onRow?:
    | ((
        record?: Record<string, unknown>,
        index?: number,
        status?: { disabled?: boolean; selected?: boolean },
      ) => TableRowAttributes)
    | undefined;
  onGroupedRow?:
    ((record?: Record<string, unknown>, index?: number) => TableRowAttributes) | undefined;
  prefixCls: string;
  renderCell?:
    | ((props: {
        column: NormalizedTableColumn<Record<string, unknown>>;
        record: Record<string, unknown>;
        rowIndex: number;
        text: unknown;
      }) => VNodeChild)
    | undefined;
  renderExpandedRow?:
    | ((props: { expanded: boolean; index: number; record: Record<string, unknown> }) => VNodeChild)
    | undefined;
  renderGroupSection?:
    | ((props: { group: Record<string, unknown>[]; groupKey: TableRowKey }) => VNodeChild)
    | undefined;
  rowExpandable?: ((record?: Record<string, unknown>) => boolean) | undefined;
  rows: VirtualTableRow[];
  treeTable?: boolean;
  rowSelection?: false | TableRowSelection<Record<string, unknown>> | undefined;
  rowSpanHover?: boolean | undefined;
  selectedKeys: ReadonlySet<TableRowKey>;
  virtualized?: boolean;
  virtualStyles?: ReadonlyMap<TableRowKey, CSSProperties> | undefined;
  virtualBodyStyle?: CSSProperties | undefined;
  virtualColumnWidths?: number[] | undefined;
}

const props = withDefaults(defineProps<Props>(), {
  componentCell: 'td',
  componentRow: 'tr',
  componentWrapper: 'tbody',
  indentSize: 20,
});
const emit = defineEmits<{
  expand: [row: FlatTableRecord<Record<string, unknown>>, event: MouseEvent];
  groupExpand: [groupKey: TableRowKey, event: MouseEvent];
  select: [row: FlatTableRecord<Record<string, unknown>>, selected: boolean, event: Event];
}>();
const actionLabels = useActionLabels();
const hoveredKeys = shallowRef(new Set<TableRowKey>());

function checkboxProps(row: FlatTableRecord<Record<string, unknown>>) {
  return (props.rowSelection && props.rowSelection.getCheckboxProps?.(row.record)) || {};
}

/** 固定 Semi 的行 Checkbox 只消费 getCheckboxProps；全选 disabled 不扩散到行。 */
function rowDisabled(row: FlatTableRecord<Record<string, unknown>>): boolean {
  return Boolean(checkboxProps(row).disabled);
}

function rowCustom(row: FlatTableRecord<Record<string, unknown>>): TableRowAttributes {
  return (
    props.onRow?.(row.record, row.index, {
      disabled: rowDisabled(row),
      selected: props.selectedKeys.has(row.key),
    }) ?? {}
  );
}

function rowAttrs(row: FlatTableRecord<Record<string, unknown>>): Record<string, unknown> {
  return Object.fromEntries(
    Object.entries(rowCustom(row)).filter(
      ([key]) => !['class', 'className', 'style', 'onClick'].includes(key),
    ),
  );
}

function rowClass(row: FlatTableRecord<Record<string, unknown>>): unknown[] {
  const custom = rowCustom(row);
  return [
    `${props.prefixCls}-row`,
    props.selectedKeys.has(row.key) ? `${props.prefixCls}-row-selected` : undefined,
    props.expandedKeys.has(row.key) ? `${props.prefixCls}-row-expanded` : undefined,
    hoveredKeys.value.has(row.key) ? `${props.prefixCls}-row-hovered` : undefined,
    custom.class,
    custom.className,
  ];
}

function handleRowMouseEnter(
  row: FlatTableRecord<Record<string, unknown>>,
  event: MouseEvent,
): void {
  const hovered = new Set<TableRowKey>([row.key]);
  if (props.rowSpanHover) {
    const current = event.currentTarget as HTMLElement;
    const body = current.parentElement;
    const rows = body ? [...body.querySelectorAll<HTMLElement>('[data-row-key]')] : [];
    const currentIndex = rows.indexOf(current);
    rows.forEach((element, sourceIndex) => {
      const spans = [...element.querySelectorAll<HTMLElement>('[rowspan]')].map((cell) =>
        Number(cell.getAttribute('rowspan') || 1),
      );
      const coversCurrent = spans.some(
        (span) => span > 1 && sourceIndex <= currentIndex && sourceIndex + span > currentIndex,
      );
      const coveredByCurrent =
        sourceIndex >= currentIndex &&
        [...current.querySelectorAll<HTMLElement>('[rowspan]')].some(
          (cell) => currentIndex + Number(cell.getAttribute('rowspan') || 1) > sourceIndex,
        );
      if (coversCurrent || coveredByCurrent) {
        const key = element.dataset.rowKey;
        const matched = props.rows.find((candidate) => String(candidate.key) === key);
        if (matched) hovered.add(matched.key);
      }
    });
  }
  hoveredKeys.value = hovered;
}

function clearRowHover(): void {
  hoveredKeys.value = new Set();
}

function hasChildren(row: FlatTableRecord<Record<string, unknown>>): boolean {
  const children = row.record.children;
  return Array.isArray(children) && children.length > 0;
}

function expandable(row: FlatTableRecord<Record<string, unknown>>): boolean {
  return props.rowExpandable
    ? props.rowExpandable(row.record)
    : Boolean(hasChildren(row) || props.expandedRowRender || props.renderExpandedRow);
}

function expandNode(row: FlatTableRecord<Record<string, unknown>>): VNodeChild {
  if ((!row.sectionRow && !expandable(row)) || props.expandIcon === false) return undefined;
  const expanded = props.expandedKeys.has(row.key);
  const icon =
    typeof props.expandIcon === 'function'
      ? props.expandIcon(expanded)
      : props.expandIcon ||
        h(props.hideExpandedColumn && !row.sectionRow ? IconTreeTriangleRight : IconChevronRight, {
          size: props.hideExpandedColumn && !row.sectionRow ? 'small' : 'default',
          class: expanded
            ? `${props.prefixCls}-expandedIcon-show`
            : `${props.prefixCls}-expandedIcon-hide`,
        });
  return h(
    'span',
    {
      'aria-label': expanded ? actionLabels.value.collapseRow : actionLabels.value.expandRow,
      class: `${props.prefixCls}-expand-icon`,
      role: 'button',
      tabindex: 0,
      onKeydown: activateButtonOnKey,
      onKeyup: activateButtonOnKey,
      onClick: (event: MouseEvent) => {
        event.stopPropagation();
        if (row.sectionRow) emit('groupExpand', row.key, event);
        else emit('expand', row, event);
      },
    },
    [icon],
  );
}

function selectionNode(row: FlatTableRecord<Record<string, unknown>>): VNodeChild {
  if (!props.rowSelection) return undefined;
  const selected = props.selectedKeys.has(row.key);
  const controlProps = checkboxProps(row);
  const disabled = Boolean(controlProps.disabled);
  const ariaLabel =
    controlProps.ariaLabel ??
    (selected && props.rowSelection.type !== 'radio'
      ? actionLabels.value.deselectRow
      : actionLabels.value.selectRow);
  const select = (checked: boolean, event: Event) => emit('select', row, checked, event);
  const origin =
    props.rowSelection.type === 'radio'
      ? h(Radio as never, {
          ...controlProps,
          ariaLabel,
          checked: selected,
          disabled,
          style: { width: '16px' },
          onChange: (event: RadioChangeEvent) =>
            select(event.target.checked, event as unknown as Event),
        })
      : h(Checkbox as never, {
          ...controlProps,
          ariaLabel,
          checked: selected,
          disabled,
          indeterminate: props.halfSelectedKeys.has(row.key),
          style: { width: '16px' },
          onChange: (event: CheckboxChangeEvent) =>
            select(event.target.checked, event as unknown as Event),
        });
  const wrappedOrigin = h(
    'span',
    {
      class: `${props.prefixCls}-selection-wrap`,
    },
    origin,
  );
  return (
    props.rowSelection.renderCell?.({
      disabled,
      inHeader: false,
      indeterminate: props.halfSelectedKeys.has(row.key),
      index: row.index,
      originNode: wrappedOrigin,
      record: row.record,
      selected,
      selectRow: select,
    }) ?? wrappedOrigin
  );
}

/** 行点击选择另外尊重 rowSelection.disabled，保持与固定 Semi 的独立禁用边界一致。 */
function handleRowClick(row: FlatTableRecord<Record<string, unknown>>, event: MouseEvent): void {
  rowCustom(row).onClick?.(event);
  if (
    props.rowSelection &&
    props.rowSelection.clickRow &&
    !props.rowSelection.disabled &&
    !rowDisabled(row)
  ) {
    emit('select', row, !props.selectedKeys.has(row.key), event);
  }
  if (props.rowSelection && props.rowSelection.clickRow) return;
  if (props.expandRowByClick && expandable(row))
    if (row.sectionRow) emit('groupExpand', row.key, event);
    else emit('expand', row, event);
}

type ExpandedCellColumn = Omit<TableColumn, 'children'>;

function expandedCell(
  row: VirtualTableRow,
): { children: VNodeChild; column: ExpandedCellColumn } | null {
  const expanded = props.expandedKeys.has(row.sourceKey ?? row.key);
  const result =
    props.renderExpandedRow?.({ expanded, index: row.index, record: row.record }) ??
    props.expandedRowRender?.(row.record, row.index, expanded);
  if (result === null || result === undefined) return null;
  // The pinned renderer unwraps object results, keeps `fixed` as metadata and
  // applies every other ColumnProp to the expanded row cell.
  if (typeof result === 'object' && !isVNode(result) && 'children' in result) {
    const payload = result as ExpandedCellColumn & { children: VNodeChild; fixed?: TableFixed };
    const column: ExpandedCellColumn = { ...payload };
    delete column.children;
    delete column.fixed;
    return { children: payload.children, column };
  }
  return { children: result as VNodeChild, column: {} };
}

function expandedColumn(row: VirtualTableRow): NormalizedTableColumn<Record<string, unknown>> {
  const cell = expandedCellAt(row);
  const expandedWidth = props.virtualColumnWidths?.reduce((sum, width) => sum + width, 0);
  return {
    key: `${row.key}-expanded-cell`,
    render: () => ({
      props: {
        colSpan: columnCount.value,
        ...(props.virtualized
          ? { style: { display: 'block', height: '100%', width: `${expandedWidth}px` } }
          : {}),
      },
      children: h(
        'div',
        {
          class: `${props.prefixCls}-expand-inner`,
          style: {
            width:
              props.expandedInnerWidth === undefined ? undefined : `${props.expandedInnerWidth}px`,
          },
        },
        cell === null ? undefined : h(TableNodeRenderer, { content: cell.children }),
      ),
    }),
    ...(cell?.column ?? {}),
  } as NormalizedTableColumn<Record<string, unknown>>;
}

// The pinned ExpandedRow evaluates expandedRowRender once per rendered expanded
// row; collapsed rows without keepDOM never call it.
const expandedCells = computed(() => {
  const cells = new Map<TableRowKey, ReturnType<typeof expandedCell>>();
  for (const row of props.rows) {
    const rendered =
      Boolean(row.expandedRow) ||
      (!props.virtualized && !row.sectionRow && (props.expandedKeys.has(row.key) || props.keepDOM));
    cells.set(row.key, rendered ? expandedCell(row) : null);
  }
  return cells;
});

function expandedCellAt(row: VirtualTableRow): ReturnType<typeof expandedCell> {
  return expandedCells.value.get(row.key) ?? null;
}

function groupRowCustom(row: FlatTableRecord<Record<string, unknown>>): TableRowAttributes {
  return props.onGroupedRow?.(row.record, row.index) ?? {};
}

function groupRowAttrs(row: FlatTableRecord<Record<string, unknown>>): Record<string, unknown> {
  return Object.fromEntries(
    Object.entries(groupRowCustom(row)).filter(
      ([key]) => !['class', 'className', 'style', 'onClick'].includes(key),
    ),
  );
}

function handleGroupClick(row: FlatTableRecord<Record<string, unknown>>, event: MouseEvent): void {
  if (props.clickGroupedRowToExpand && row.groupKey !== undefined) {
    emit('groupExpand', row.groupKey, event);
  }
  groupRowCustom(row).onClick?.(event);
}

function groupColumn(
  row: FlatTableRecord<Record<string, unknown>>,
): NormalizedTableColumn<Record<string, unknown>> {
  const rendered = props.renderGroupSection?.({ group: row.group ?? [], groupKey: row.key });
  return {
    key: 'group-section',
    render: () => ({ props: { colSpan: columnCount.value }, children: rendered }),
  };
}

const columnCount = computed(() => Math.max(1, props.columns.length));
</script>

<template>
  <component
    :is="props.componentWrapper"
    :class="`${props.prefixCls}-tbody`"
    :style="props.virtualBodyStyle"
  >
    <template v-for="row in props.rows" :key="row.key">
      <component
        :is="props.componentRow"
        v-if="row.sectionRow"
        v-bind="groupRowAttrs(row)"
        :class="[
          `${props.prefixCls}-row-section`,
          props.expandedKeys.has(row.key) ? 'on' : undefined,
          groupRowCustom(row).class,
          groupRowCustom(row).className,
        ]"
        :style="[props.virtualStyles?.get(row.key), groupRowCustom(row).style as StyleValue]"
        :aria-expanded="props.expandedKeys.has(row.key)"
        :data-row-key="row.key"
        :aria-rowindex="row.index + 1"
        aria-level="1"
        role="row"
        @click="handleGroupClick(row, $event)"
      >
        <TableCell
          :is-section="true"
          :width="
            props.virtualized
              ? props.virtualColumnWidths?.reduce((sum, width) => sum + width, 0)
              : undefined
          "
          :column="groupColumn(row)"
          :column-index="0"
          :component="props.componentCell"
          :direction="props.direction"
          :expand-node="expandNode(row)"
          :expanded="props.expandedKeys.has(row.key)"
          :prefix-cls="props.prefixCls"
          :record="row.record"
          :row-index="row.index"
        />
      </component>
      <component
        :is="props.componentRow"
        v-else-if="!row.expandedRow"
        v-bind="rowAttrs(row)"
        :class="rowClass(row)"
        :style="[props.virtualStyles?.get(row.key), rowCustom(row).style as StyleValue]"
        :data-row-key="row.key"
        :aria-expanded="expandable(row) ? props.expandedKeys.has(row.key) : undefined"
        :aria-level="
          props.treeTable ||
          expandable(row) ||
          (props.hideExpandedColumn && (props.expandedRowRender || props.renderExpandedRow))
            ? row.level + 1
            : props.expandedKeys.has(row.key)
              ? 2
              : undefined
        "
        :aria-rowindex="row.index + 1"
        role="row"
        @click="handleRowClick(row, $event)"
        @mouseenter="handleRowMouseEnter(row, $event)"
        @mouseleave="clearRowHover"
      >
        <TableCell
          v-for="(column, columnIndex) in props.columns"
          :key="columnIndex"
          :column="column"
          :column-index="columnIndex"
          :width="props.virtualized ? props.virtualColumnWidths?.[columnIndex] : undefined"
          :expansion-disabled="column.__kind === 'expand' && !expandable(row)"
          :component="props.componentCell"
          :direction="props.direction"
          :expanded="props.expandedKeys.has(row.key)"
          :expand-node="
            column.__kind === 'expand' ||
            (props.hideExpandedColumn &&
              columnIndex === (props.rowSelection && !props.rowSelection.hidden ? 1 : 0))
              ? expandNode(row)
              : undefined
          "
          :fixed-edge="props.fixedOffsets.get(column.key)?.edge"
          :fixed-offset="props.fixedOffsets.get(column.key)?.value"
          :fixed-side="props.fixedOffsets.get(column.key)?.side"
          :indent="
            props.hideExpandedColumn &&
            columnIndex === (props.rowSelection && !props.rowSelection.hidden ? 1 : 0)
              ? row.level +
                ((props.treeTable || props.expandedRowRender || props.renderExpandedRow) &&
                !expandable(row) &&
                props.expandIcon !== false
                  ? 1
                  : 0)
              : 0
          "
          :indent-size="props.indentSize"
          :prefix-cls="props.prefixCls"
          :record="row.record"
          :render-cell="column.__kind === 'selection' ? () => selectionNode(row) : props.renderCell"
          :row-index="row.index"
          :selected="props.selectedKeys.has(row.key)"
          :selection-node="selectionNode(row)"
          :hovered="hoveredKeys.has(row.key)"
        />
      </component>
      <component
        :is="props.componentRow"
        v-if="
          row.expandedRow ||
          (!props.virtualized &&
            !row.sectionRow &&
            expandedCellAt(row) != null &&
            (props.expandedKeys.has(row.key) || props.keepDOM))
        "
        :class="[
          `${props.prefixCls}-row`,
          `${props.prefixCls}-row-expand`,
          !props.expandedKeys.has(row.sourceKey ?? row.key)
            ? `${props.prefixCls}-row-hidden`
            : undefined,
        ]"
        :style="props.virtualStyles?.get(row.key)"
        aria-level="2"
        :aria-rowindex="props.virtualized ? row.index + 1 : undefined"
        :data-row-key="row.expandedRow ? row.key : `${row.record.key}-expanded-row`"
        role="row"
      >
        <TableCell
          :column="expandedColumn(row)"
          :column-index="0"
          :component="props.componentCell"
          :direction="props.direction"
          :prefix-cls="props.prefixCls"
          :record="row.record"
          :row-index="row.index"
        />
      </component>
    </template>
  </component>
</template>
