package stack;

import java.util.ArrayDeque;
import java.util.Arrays;
import java.util.Deque;

/**
 * 739. Daily Temperatures (Medium)
 * https://leetcode.com/problems/daily-temperatures/
 *
 * Given an array of daily temperatures, return an array answer where answer[i] is the number of
 * days you have to wait after day i to get a warmer temperature. If there is no future day for
 * which this is possible, answer[i] = 0.
 *
 * Example 1: [73,74,75,71,69,72,76,73] -> [1,1,4,2,1,1,0,0]
 * Example 2: [30,40,50,60]             -> [1,1,1,0]
 * Example 3: [30,60,90]                -> [1,1,0]
 *
 * Constraints: 1 <= temperatures.length <= 10^5, 30 <= temperatures[i] <= 100
 *
 * Pattern: monotonic decreasing stack of indices = "days still waiting for a warmer day".
 * Next greater element for every index in O(n).
 */
public class P0739_DailyTemperatures {

    /** 1. Brute force: for each day, scan forward. Time O(n^2), Space O(1) extra. */
    public static int[] bruteForce(int[] t) {
        int n = t.length;
        int[] ans = new int[n];
        for (int i = 0; i < n; i++) {
            for (int j = i + 1; j < n; j++) {
                if (t[j] > t[i]) { ans[i] = j - i; break; }
            }
        }
        return ans;
    }

    /** 2. Optimal: monotonic stack. Each index is pushed and popped at most once. Time O(n), Space O(n). */
    public static int[] dailyTemperatures(int[] t) {
        int n = t.length;
        int[] ans = new int[n];
        Deque<Integer> stack = new ArrayDeque<>();     // indices, temperatures decreasing from bottom to top
        for (int i = 0; i < n; i++) {
            while (!stack.isEmpty() && t[i] > t[stack.peek()]) {
                int j = stack.pop();                   // day j finally found its warmer day: i
                ans[j] = i - j;
            }
            stack.push(i);
        }
        return ans;                                    // anything left on the stack stays 0
    }

    public static void main(String[] args) {
        int[][] in = {{73, 74, 75, 71, 69, 72, 76, 73}, {30, 40, 50, 60}, {30, 60, 90}, {90, 80, 70}, {50}};
        int[][] want = {{1, 1, 4, 2, 1, 1, 0, 0}, {1, 1, 1, 0}, {1, 1, 0}, {0, 0, 0}, {0}};
        for (int i = 0; i < in.length; i++) {
            if (!Arrays.equals(bruteForce(in[i]), want[i])) throw new AssertionError("brute " + i);
            if (!Arrays.equals(dailyTemperatures(in[i]), want[i])) throw new AssertionError("optimal " + i);
        }
        System.out.println("P0739_DailyTemperatures: all tests passed");
    }
}
