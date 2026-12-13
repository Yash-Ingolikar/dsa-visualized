package stack;

import java.util.ArrayDeque;
import java.util.ArrayList;
import java.util.Deque;
import java.util.List;

/**
 * 155. Min Stack (Medium)
 * https://leetcode.com/problems/min-stack/
 *
 * Design a stack that supports push, pop, top, and retrieving the minimum element, each in O(1).
 *   MinStack()        initializes the stack
 *   void push(int v)  pushes v
 *   void pop()        removes the top
 *   int top()         gets the top
 *   int getMin()      gets the minimum element in the stack
 *
 * Example: push(-2), push(0), push(-3), getMin() -> -3, pop(), top() -> 0, getMin() -> -2
 *
 * Constraints: pop/top/getMin are only called on a non-empty stack; up to 3 * 10^4 calls.
 *
 * Pattern: store extra state per stack level. Each level remembers "the min of everything at or below me".
 */
public class P0155_MinStack {

    /** 1. Brute force: a plain list; getMin scans everything. getMin O(n), others O(1). */
    static class BruteMinStack {
        private final List<Integer> list = new ArrayList<>();
        void push(int v) { list.add(v); }
        void pop() { list.remove(list.size() - 1); }
        int top() { return list.get(list.size() - 1); }
        int getMin() {
            int m = Integer.MAX_VALUE;
            for (int x : list) m = Math.min(m, x);
            return m;
        }
    }

    /** 2. Optimal: a second stack holding the running minimum at each level. All ops O(1), Space O(n). */
    static class MinStack {
        private final Deque<Integer> stack = new ArrayDeque<>();
        private final Deque<Integer> mins = new ArrayDeque<>();
        void push(int v) {
            stack.push(v);
            mins.push(mins.isEmpty() ? v : Math.min(v, mins.peek()));
        }
        void pop() { stack.pop(); mins.pop(); }
        int top() { return stack.peek(); }
        int getMin() { return mins.peek(); }
    }

    public static void main(String[] args) {
        BruteMinStack b = new BruteMinStack();
        MinStack m = new MinStack();
        int[] pushes = {-2, 0, -3};
        for (int v : pushes) { b.push(v); m.push(v); }
        if (b.getMin() != -3 || m.getMin() != -3) throw new AssertionError("min after pushes");
        b.pop(); m.pop();
        if (b.top() != 0 || m.top() != 0) throw new AssertionError("top");
        if (b.getMin() != -2 || m.getMin() != -2) throw new AssertionError("min after pop");
        MinStack d = new MinStack();
        d.push(1); d.push(1); d.pop();
        if (d.getMin() != 1) throw new AssertionError("duplicates");
        System.out.println("P0155_MinStack: all tests passed");
    }
}
