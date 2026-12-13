package prefixsum;

/**
 * 303. Range Sum Query - Immutable (Easy)
 * https://leetcode.com/problems/range-sum-query-immutable/
 *
 * Given an integer array nums, handle multiple queries of the type: calculate the sum of the elements
 * of nums between indices left and right inclusive. Implement NumArray:
 *   NumArray(int[] nums)          initializes the object with the integer array nums.
 *   int sumRange(int left, int right) returns nums[left] + nums[left + 1] + ... + nums[right].
 *
 * Example: nums = [-2, 0, 3, -5, 2, -1]
 *   sumRange(0, 2) -> 1, sumRange(2, 5) -> -1, sumRange(0, 5) -> -3
 *
 * Constraints: 1 <= nums.length <= 10^4, at most 10^4 calls to sumRange.
 *
 * Pattern: prefix sums. prefix[i] = sum of the first i numbers, so sum(l..r) = prefix[r+1] - prefix[l].
 */
public class P0303_RangeSumQueryImmutable {

    /** 1. Brute force: loop over the range on every query. O(n) per query, O(1) space. */
    static class NumArrayBrute {
        private final int[] nums;
        NumArrayBrute(int[] nums) { this.nums = nums; }
        int sumRange(int left, int right) {
            int s = 0;
            for (int i = left; i <= right; i++) s += nums[i];
            return s;
        }
    }

    /**
     * 2. Optimal: prefix sums. O(n) build once, O(1) per query, O(n) space.
     * prefix has length n + 1 with prefix[0] = 0, which removes the "left == 0" special case.
     */
    static class NumArray {
        private final int[] prefix;
        NumArray(int[] nums) {
            prefix = new int[nums.length + 1];
            for (int i = 0; i < nums.length; i++) prefix[i + 1] = prefix[i] + nums[i];
        }
        int sumRange(int left, int right) {
            return prefix[right + 1] - prefix[left];
        }
    }

    public static void main(String[] args) {
        int[] nums = {-2, 0, 3, -5, 2, -1};
        int[][] q = {{0, 2}, {2, 5}, {0, 5}, {3, 3}};
        int[] want = {1, -1, -3, -5};
        NumArrayBrute b = new NumArrayBrute(nums);
        NumArray o = new NumArray(nums);
        for (int i = 0; i < q.length; i++) {
            if (b.sumRange(q[i][0], q[i][1]) != want[i]) throw new AssertionError("brute " + i);
            if (o.sumRange(q[i][0], q[i][1]) != want[i]) throw new AssertionError("optimal " + i);
        }
        System.out.println("P0303_RangeSumQueryImmutable: all tests passed");
    }
}
