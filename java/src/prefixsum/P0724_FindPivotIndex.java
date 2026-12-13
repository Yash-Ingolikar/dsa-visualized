package prefixsum;

/**
 * 724. Find Pivot Index (Easy)
 * https://leetcode.com/problems/find-pivot-index/
 *
 * Given an array of integers nums, calculate the pivot index: the index where the sum of all the numbers
 * strictly to the left equals the sum of all the numbers strictly to the right. If the index is on the
 * left edge, the left sum is 0 (same for the right edge). Return the leftmost pivot index, or -1.
 *
 * Example 1: nums = [1,7,3,6,5,6] -> 3   (1+7+3 = 11 = 5+6)
 * Example 2: nums = [1,2,3]       -> -1
 * Example 3: nums = [2,1,-1]      -> 0   (left 0, right 1 + -1 = 0)
 *
 * Constraints: 1 <= nums.length <= 10^4, -1000 <= nums[i] <= 1000
 *
 * Pattern: prefix sum with the total: right sum = total - left sum - nums[i].
 */
public class P0724_FindPivotIndex {

    /** 1. Brute force: compute left and right sums for every index. Time O(n^2), Space O(1). */
    public static int bruteForce(int[] nums) {
        for (int i = 0; i < nums.length; i++) {
            int left = 0, right = 0;
            for (int j = 0; j < i; j++) left += nums[j];
            for (int j = i + 1; j < nums.length; j++) right += nums[j];
            if (left == right) return i;
        }
        return -1;
    }

    /** 2. Optimal: total once, then a running left sum. Time O(n), Space O(1). */
    public static int pivotIndex(int[] nums) {
        int total = 0;
        for (int x : nums) total += x;
        int left = 0;
        for (int i = 0; i < nums.length; i++) {
            int right = total - left - nums[i];
            if (left == right) return i;
            left += nums[i];
        }
        return -1;
    }

    public static void main(String[] args) {
        int[][] in = {{1, 7, 3, 6, 5, 6}, {1, 2, 3}, {2, 1, -1}, {0}, {-1, -1, 0, 1, 1, 0}};
        int[] want = {3, -1, 0, 0, 5};
        for (int i = 0; i < in.length; i++) {
            if (bruteForce(in[i]) != want[i]) throw new AssertionError("brute " + i);
            if (pivotIndex(in[i]) != want[i]) throw new AssertionError("optimal " + i);
        }
        System.out.println("P0724_FindPivotIndex: all tests passed");
    }
}
