package stack;

import java.util.ArrayDeque;
import java.util.Deque;

/**
 * 84. Largest Rectangle in Histogram (Hard)
 * https://leetcode.com/problems/largest-rectangle-in-histogram/
 *
 * Given an array of integers heights representing a histogram's bar heights where the width of each
 * bar is 1, return the area of the largest rectangle in the histogram.
 *
 * Example 1: heights = [2,1,5,6,2,3] -> 10   (bars 5 and 6, height 5, width 2)
 * Example 2: heights = [2,4]         -> 4
 *
 * Constraints: 1 <= heights.length <= 10^5, 0 <= heights[i] <= 10^4
 *
 * Pattern: monotonic increasing stack. When a bar is popped, the current index is the first shorter bar
 * on its right and the new stack top is the first shorter bar on its left, so its widest rectangle is known.
 */
public class P0084_LargestRectangleInHistogram {

    /** 1. Brute force: every pair (i, j), height = min in between. Time O(n^2), Space O(1). */
    public static int bruteForce(int[] h) {
        int best = 0;
        for (int i = 0; i < h.length; i++) {
            int min = Integer.MAX_VALUE;
            for (int j = i; j < h.length; j++) {
                min = Math.min(min, h[j]);
                best = Math.max(best, min * (j - i + 1));
            }
        }
        return best;
    }

    /** 2. Expand from each bar while neighbours are at least as tall. Time O(n^2) worst case, Space O(1). */
    public static int expand(int[] h) {
        int best = 0;
        for (int i = 0; i < h.length; i++) {
            int l = i, r = i;
            while (l > 0 && h[l - 1] >= h[i]) l--;
            while (r < h.length - 1 && h[r + 1] >= h[i]) r++;
            best = Math.max(best, h[i] * (r - l + 1));
        }
        return best;
    }

    /** 3. Optimal: monotonic stack of indices with increasing heights. Time O(n), Space O(n). */
    public static int largestRectangleArea(int[] h) {
        int n = h.length, best = 0;
        Deque<Integer> stack = new ArrayDeque<>();
        for (int i = 0; i <= n; i++) {
            int cur = (i == n) ? 0 : h[i];            // a 0-height bar at the end flushes the stack
            while (!stack.isEmpty() && cur < h[stack.peek()]) {
                int height = h[stack.pop()];
                int left = stack.isEmpty() ? -1 : stack.peek();
                int width = i - left - 1;
                best = Math.max(best, height * width);
            }
            stack.push(i);
        }
        return best;
    }

    public static void main(String[] args) {
        int[][] in = {{2, 1, 5, 6, 2, 3}, {2, 4}, {1}, {2, 2, 2}, {6, 2, 5, 4, 5, 1, 6}, {0, 0}};
        int[] want = {10, 4, 1, 6, 12, 0};
        for (int i = 0; i < in.length; i++) {
            if (bruteForce(in[i]) != want[i]) throw new AssertionError("brute " + i);
            if (expand(in[i]) != want[i]) throw new AssertionError("expand " + i);
            if (largestRectangleArea(in[i]) != want[i]) throw new AssertionError("optimal " + i);
        }
        System.out.println("P0084_LargestRectangleInHistogram: all tests passed");
    }
}
