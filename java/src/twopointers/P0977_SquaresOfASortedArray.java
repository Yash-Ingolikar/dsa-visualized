package twopointers;

import java.util.Arrays;

/**
 * 977. Squares of a Sorted Array (Easy)
 * https://leetcode.com/problems/squares-of-a-sorted-array/
 *
 * Given an integer array nums sorted in non-decreasing order, return an array of the squares of
 * each number sorted in non-decreasing order.
 *
 * Example 1: nums = [-4,-1,0,3,10]  -> [0,1,9,16,100]
 * Example 2: nums = [-7,-3,2,3,11]  -> [4,9,9,49,121]
 *
 * Constraints: 1 <= nums.length <= 10^4, -10^4 <= nums[i] <= 10^4, sorted non-decreasing.
 * Follow up: squaring each element and sorting is trivial; find an O(n) solution.
 *
 * Pattern: two pointers from opposite ends, filling the result from the back.
 */
public class P0977_SquaresOfASortedArray {

    /** 1. Brute force: square everything, then sort. Time O(n log n), Space O(n) for the output (+ sort stack). */
    public static int[] bruteForce(int[] nums) {
        int[] out = new int[nums.length];
        for (int i = 0; i < nums.length; i++) out[i] = nums[i] * nums[i];
        Arrays.sort(out);
        return out;
    }

    /**
     * 2. Optimal: two pointers. Time O(n), Space O(n) for the output only.
     * The biggest square is always at one of the two ends (most negative or most positive number),
     * so take the larger end and write it into the last free slot.
     */
    public static int[] sortedSquares(int[] nums) {
        int n = nums.length;
        int[] out = new int[n];
        int left = 0, right = n - 1;
        for (int pos = n - 1; pos >= 0; pos--) {
            int l2 = nums[left] * nums[left];
            int r2 = nums[right] * nums[right];
            if (l2 > r2) {
                out[pos] = l2;
                left++;
            } else {
                out[pos] = r2;
                right--;
            }
        }
        return out;
    }

    public static void main(String[] args) {
        int[][] in = {{-4, -1, 0, 3, 10}, {-7, -3, 2, 3, 11}, {1, 2, 3}, {-3, -2, -1}, {0}};
        int[][] want = {{0, 1, 9, 16, 100}, {4, 9, 9, 49, 121}, {1, 4, 9}, {1, 4, 9}, {0}};
        for (int i = 0; i < in.length; i++) {
            check(bruteForce(in[i]), want[i]);
            check(sortedSquares(in[i]), want[i]);
        }
        System.out.println("P0977_SquaresOfASortedArray: all tests passed");
    }

    private static void check(int[] got, int[] want) {
        if (!Arrays.equals(got, want)) throw new AssertionError("got " + Arrays.toString(got) + ", want " + Arrays.toString(want));
    }
}
