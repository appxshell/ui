// The list to put in order, and the order it has.

import { mount, signal, View } from "nsh";
import { Window } from "nsh/desktop";
import { applyPreferences, Card, Text } from "xshell-ui";

import { ReorderList, type Task } from "./ReorderList";

const TASKS: readonly Task[] = ["Plan", "Draft", "Review", "Publish"].map((title) => ({
  id: title.toLowerCase(),
  title,
}));

function Fixture() {
  applyPreferences({ theme: "shellui" });
  const tasks = signal(TASKS);
  return (
    <View class="bg-background flex-1 gap-4 p-4">
      <Card>
        <ReorderList accessibilityLabel="Tasks" tasks={tasks()} onReorder={(next) => tasks.set(next)} />
      </Card>
      <Text testID="order">
        {tasks()
          .map((task) => task.id)
          .join(" ")}
      </Text>
    </View>
  );
}

mount(() => <Window id="main">{Fixture}</Window>);
