// Carousel: nsh/base Carousel, slides shown one at a time, with buttons and dots under them.

import { type JSX, type StyleProp, View, type ViewStyle } from "nsh";
import {
  Carousel as BaseCarousel,
  CarouselContent,
  CarouselItem,
  CarouselNext,
  CarouselPagination,
  CarouselPaginationItem,
  CarouselPrevious,
} from "nsh/base";

import { cx, focusRingStyle, iconSize, look, surfaceMotion, uiString } from "../core";
import { Icon } from "../icon";
import { carouselLook, type CarouselPart } from "./look";

export type CarouselProps<T> = {
  /** What the slides are: "Product photos". */
  accessibilityLabel: string;
  items: readonly T[];
  /** What a slide shows, for a screen reader: "Front view". */
  itemLabel: (item: T) => string;
  renderItem: (item: T) => JSX.Element;
  /** The slide shown, from 0, when the app keeps it. */
  index?: number;
  /** The slide shown at first (default 0). */
  defaultIndex?: number;
  onChange?: (event: { index: number }) => void;
  /** The first slide follows the last (default `false`). */
  loop?: boolean;
  class?: string;
  style?: StyleProp<ViewStyle>;
  /** Names the carousel; its slides take `<testID>-content`, its buttons `<testID>-previous` and `<testID>-next`. */
  testID?: string;
};

export function Carousel<T>(props: CarouselProps<T>) {
  const part = (name: CarouselPart) => look(carouselLook, name, {});
  const partID = (name: string) => (props.testID === undefined ? undefined : props.testID + "-" + name);
  const dot = () => Math.round(iconSize("sm") / 2);

  return (
    <BaseCarousel
      index={props.index}
      defaultIndex={props.defaultIndex}
      looping={props.loop}
      onChange={props.onChange}
      accessibilityLabel={props.accessibilityLabel}
      testID={props.testID}
      class={cx(part("container"), props.class)}
      focusVisibleStyle={focusRingStyle()}
      style={props.style}
    >
      <CarouselContent testID={partID("content")} class={part("content")}>
        <Each of={props.items} key="index">
          {(item, index) => (
            <CarouselItem
              class={part("slide")}
              accessibilityLabel={uiString("slideOf", {
                n: index() + 1,
                count: props.items.length,
                label: props.itemLabel(item()),
              })}
            >
              {props.renderItem(item())}
            </CarouselItem>
          )}
        </Each>
      </CarouselContent>
      <If when={props.items.length > 1}>
        <View class={part("controls")}>
          <CarouselPrevious
            accessibilityLabel={uiString("previousSlide")}
            testID={partID("previous")}
            class={part("step")}
            focusVisibleStyle={focusRingStyle()}
            style={surfaceMotion()}
          >
            <Icon name="chevron-left" />
          </CarouselPrevious>
          <CarouselPagination class={part("dots")} accessibilityLabel={uiString("chooseSlide")}>
            <Each of={props.items} key="index">
              {(_, index) => (
                <CarouselPaginationItem
                  index={index()}
                  accessibilityLabel={uiString("slide", { n: index() + 1 })}
                  testID={partID("dot-" + (index() + 1))}
                  class={part("dotItem")}
                  focusVisibleStyle={focusRingStyle()}
                >
                  <View class={part("dot")} style={{ width: dot(), height: dot(), ...surfaceMotion() }} />
                </CarouselPaginationItem>
              )}
            </Each>
          </CarouselPagination>
          <CarouselNext
            accessibilityLabel={uiString("nextSlide")}
            testID={partID("next")}
            class={part("step")}
            focusVisibleStyle={focusRingStyle()}
            style={surfaceMotion()}
          >
            <Icon name="chevron-right" />
          </CarouselNext>
        </View>
      </If>
    </BaseCarousel>
  );
}
