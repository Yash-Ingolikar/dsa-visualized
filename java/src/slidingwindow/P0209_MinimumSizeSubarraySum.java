package slidingwindow;

/**
 * 209. Minimum Size Subarray Sum (Medium)
 * https://leetcode.com/problems/minimum-size-subarray-sum/
 *
 * Given an array of positive integers nums and a positive integer target, return the minimal length of
 * a subarray whose sum is greater than or equal to target. If there is no such subarray, return 0.
 *
 * Example 1: target = 7, nums = [2,3,1,2,4,3] -> 2   ([4,3])
 * Example 2: target = 4, nums = [1,4,4]       -> 1
 * Example 3: target = 11, nums = [1,1,1,1,1,1,1,1] -> 0
 *
 * Constraints: 1 <= target <= 10^9, 1 <= nums.length <= 10^5, 1 <= nums[i] <= 10^4
 * Follow up: O(n) solution, then an O(n log n) one.
 *
 * Pattern: variable sliding window, SHORTEST version (shrink while the window is valid).
 * Works because all numbers are positive: growing the window only increases the sum.
 */
public class P0209_MinimumSizeSubarraySum {

    /** 1. Brute force: every start, extend until sum >= target. Time O(n^2), Space O(1). */
    public static int bruteForce(int target, int[] nums) {
        int best = Integer.MAX_VALUE;
        for (int i = 0; i < nums.length; i++) {
            int sum = 0;
            for (int j = i; j < nums.length; j++) {
                sum += nums[j];
                if (sum >= target) { best = Math.min(best, j - i + 1); break; }
            }
        }
        return best == Integer.MAX_VALUE ? 0 : best;
    }

    /** 2. Prefix sums + binary search for each start. Time O(n log n), Space O(n). */
    public static int prefixBinarySearch(int target, int[] nums) {
        int n = nums.length;
        long[] pre = new long[n + 1];
        for (int i = 0; i < n; i++) pre[i + 1] = pre[i] + nums[i];
        int best = Integer.MAX_VALUE;
        for (int i = 0; i < n; i++) {
            long want = pre[i] + target;           // smallest j with pre[j] >= want
            int lo = i + 1, hi = n;
            while (lo < hi) {
                int mid = (lo + hi) / 2;
                if (pre[mid] >= want) hi = mid; else lo = mid + 1;
            }
            if (pre[lo] >= want) best = Math.min(best, lo - i);
        }
        return best == Integer.MAX_VALUE ? 0 : best;
    }

    /** 3. Optimal: sliding window. Time O(n), Space O(1). */
    public static int minSubArrayLen(int target, int[] nums) {
        int left = 0, sum = 0, best = Integer.MAX_VALUE;
        for (int right = 0; right < nums.length; right++) {
            sum += nums[right];
            while (sum >= target) {                 // valid: record, then try to make it shorter
                best = Math.min(best, right - left + 1);
                sum -= nums[left];
                left++;
            }
        }
        return best == Integer.MAX_VALUE ? 0 : best;
    }

    public static void main(String[] args) {
        int[] targets = {7, 4, 11, 15, 3};
        int[][] in = {{2, 3, 1, 2, 4, 3}, {1, 4, 4}, {1, 1, 1, 1, 1, 1, 1, 1}, {1, 2, 3, 4, 5}, {1, 1}};
        int[] want = {2, 1, 0, 5, 0};
        for (int i = 0; i < in.length; i++) {
            if (bruteForce(targets[i], in[i]) != want[i]) throw new AssertionError("brute " + i);
            if (prefixBinarySearch(targets[i], in[i]) != want[i]) throw new AssertionError("binary " + i);
            if (minSubArrayLen(targets[i], in[i]) != want[i]) throw new AssertionError("optimal " + i);
        }
        System.out.println("P0209_MinimumSizeSubarraySum: all tests passed");
    }
}
