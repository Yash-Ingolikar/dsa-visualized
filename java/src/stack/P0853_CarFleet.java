package stack;

import java.util.ArrayDeque;
import java.util.Arrays;
import java.util.Deque;

/**
 * 853. Car Fleet (Medium)
 * https://leetcode.com/problems/car-fleet/
 *
 * There are n cars going to the same destination along a one-lane road at mile `target`.
 * Car i starts at position[i] and drives at speed[i] miles per hour. A car can never pass another
 * car; it can catch up and then drives bumper to bumper at the slower car's speed. A car fleet is a
 * group of cars driving together. If a car catches up with a fleet exactly at the destination, it
 * still counts as one fleet. Return the number of car fleets that arrive at the destination.
 *
 * Example 1: target = 12, position = [10,8,0,5,3], speed = [2,4,1,1,3] -> 3
 * Example 2: target = 10, position = [3], speed = [3] -> 1
 * Example 3: target = 100, position = [0,2,4], speed = [4,2,1] -> 1
 *
 * Constraints: 1 <= n <= 10^5, 0 < target <= 10^6, all positions distinct and < target.
 *
 * Pattern: sort by position, then process from the car closest to the target. Arrival times on a
 * stack: a car that would arrive sooner than the fleet ahead of it joins that fleet.
 */
public class P0853_CarFleet {

    private static Integer[] orderByPositionDesc(int[] position) {
        Integer[] idx = new Integer[position.length];
        for (int i = 0; i < idx.length; i++) idx[i] = i;
        Arrays.sort(idx, (a, b) -> position[b] - position[a]);
        return idx;
    }

    /** 1. Sort + stack of arrival times (easy to visualise). Time O(n log n), Space O(n). */
    public static int withStack(int target, int[] position, int[] speed) {
        Deque<Double> stack = new ArrayDeque<>();
        for (int i : orderByPositionDesc(position)) {
            double time = (double) (target - position[i]) / speed[i];
            if (!stack.isEmpty() && time <= stack.peek()) continue; // catches the fleet ahead: merges
            stack.push(time);                                       // too slow: starts a new fleet
        }
        return stack.size();
    }

    /** 2. Same idea, only the slowest arrival time ahead is needed. Time O(n log n), Space O(n) for sorting. */
    public static int carFleet(int target, int[] position, int[] speed) {
        int fleets = 0;
        double slowestAhead = 0;
        for (int i : orderByPositionDesc(position)) {
            double time = (double) (target - position[i]) / speed[i];
            if (time > slowestAhead) {
                fleets++;
                slowestAhead = time;
            }
        }
        return fleets;
    }

    public static void main(String[] args) {
        int[] targets = {12, 10, 100, 10};
        int[][] pos = {{10, 8, 0, 5, 3}, {3}, {0, 2, 4}, {6, 8}};
        int[][] spd = {{2, 4, 1, 1, 3}, {3}, {4, 2, 1}, {3, 2}};
        int[] want = {3, 1, 1, 2};
        for (int i = 0; i < want.length; i++) {
            if (withStack(targets[i], pos[i], spd[i]) != want[i]) throw new AssertionError("stack " + i);
            if (carFleet(targets[i], pos[i], spd[i]) != want[i]) throw new AssertionError("optimal " + i);
        }
        System.out.println("P0853_CarFleet: all tests passed");
    }
}
