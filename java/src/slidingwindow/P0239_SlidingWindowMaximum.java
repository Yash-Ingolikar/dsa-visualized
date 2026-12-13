package slidingwindow;

import java.util.ArrayDeque;
import java.util.Arrays;
import java.util.Collections;
import java.util.Deque;
import java.util.PriorityQueue;

/**
 * 239. Sliding Window Maximum (Hard)
 * https://leetcode.com/problems/sliding-window-maximum/
 *
 * You are given an array of integers nums and a sliding window of size k which moves from the very
 * left of the array to the very right. You can only see the k numbers in the window. Each time the
 * window moves right by one position. Return the max of each window.
 *
 * Example 1: nums = [1,3,-1,-3,5,3,6,7], k = 3 -> [3,3,5,5,6,7]
 * Example 2: nums = [1], k = 1                  -> [1]
 *
 * Constraints: 1 <= nums.length <= 10^5, -10^4 <= nums[i] <= 10^4, 1 <= k <= nums.length
 *
 * Pattern: fixed sliding window + MONOTONIC DEQUE (indices whose values are decreasing).
 */
public class P0239_SlidingWindowMaximum {

    /** 1. Brute force: scan each window for its max. Time O(n * k), Space O(1) extra. */
    public static int[] bruteForce(int[] nums, int k) {
        int[] out = new int[nums.length - k + 1];
        for (int i = 0; i + k <= nums.length; i++) {
            int max = Integer.MIN_VALUE;
            for (int j = i; j < i + k; j++) max = Math.max(max, nums[j]);
            out[i] = max;
        }
        return out;
    }

    /** 2. Max-heap of (value, index), lazily dropping indices that fell out. Time O(n log n), Space O(n). */
    public static int[] heap(int[] nums, int k) {
        PriorityQueue<int[]> pq = new PriorityQueue<>((a, b) -> b[0] != a[0] ? b[0] - a[0] : b[1] - a[1]);
        int[] out = new int[nums.length - k + 1];
        for (int i = 0; i < nums.length; i++) {
            pq.offer(new int[]{nums[i], i});
            while (pq.peek()[1] <= i - k) pq.poll();
            if (i >= k - 1) out[i - k + 1] = pq.peek()[0];
        }
        return out;
    }

    /**
     * 3. Optimal: monotonic deque. Time O(n), Space O(k).
     * The deque holds indices with DECREASING values. A smaller value behind a newer bigger value can
     * never be a max again (the bigger one is newer and stays longer), so pop it.
     * Front of the deque = index of the current max.
     */
    public static int[] maxSlidingWindow(int[] nums, int k) {
        Deque<Integer> dq = new ArrayDeque<>();
        int[] out = new int[nums.length - k + 1];
        for (int i = 0; i < nums.length; i++) {
            if (!dq.isEmpty() && dq.peekFirst() <= i - k) dq.pollFirst();           // front left the window
            while (!dq.isEmpty() && nums[dq.peekLast()] <= nums[i]) dq.pollLast();  // useless smaller values
            dq.offerLast(i);
            if (i >= k - 1) out[i - k + 1] = nums[dq.peekFirst()];
        }
        return out;
    }

    public static void main(String[] args) {
        int[][] in = {{1, 3, -1, -3, 5, 3, 6, 7}, {1}, {9, 8, 7, 6, 5}, {1, 2, 3, 4}, {4, 4, 4, 1}};
        int[] ks = {3, 1, 2, 2, 2};
        int[][] want = {{3, 3, 5, 5, 6, 7}, {1}, {9, 8, 7, 6}, {2, 3, 4}, {4, 4, 4}};
        for (int i = 0; i < in.length; i++) {
            check(bruteForce(in[i], ks[i]), want[i]);
            check(heap(in[i], ks[i]), want[i]);
            check(maxSlidingWindow(in[i], ks[i]), want[i]);
        }
        System.out.println("P0239_SlidingWindowMaximum: all tests passed");
    }

    private static void check(int[] got, int[] want) {
        if (!Arrays.equals(got, want)) throw new AssertionError("got " + Arrays.toString(got) + ", want " + Arrays.toString(want));
    }
}
