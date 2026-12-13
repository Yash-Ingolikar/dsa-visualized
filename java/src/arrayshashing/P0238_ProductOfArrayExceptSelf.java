package arrayshashing;

import java.util.Arrays;

/**
 * 238. Product of Array Except Self (Medium)
 * https://leetcode.com/problems/product-of-array-except-self/
 *
 * Given an integer array nums, return an array answer such that answer[i] is equal to the product of
 * all the elements of nums except nums[i]. The product of any prefix or suffix fits in a 32-bit int.
 * You must write an algorithm that runs in O(n) time and WITHOUT using the division operation.
 *
 * Example 1: nums = [1,2,3,4]       -> [24,12,8,6]
 * Example 2: nums = [-1,1,0,-3,3]   -> [0,0,9,0,0]
 *
 * Constraints: 2 <= nums.length <= 10^5, -30 <= nums[i] <= 30
 * Follow up: O(1) extra space (the output array does not count).
 *
 * Pattern: prefix and suffix products. answer[i] = (product of everything left of i) * (everything right of i).
 */
public class P0238_ProductOfArrayExceptSelf {

    /** 1. Brute force: multiply everything except i, for each i. Time O(n^2), Space O(1). */
    public static int[] bruteForce(int[] nums) {
        int[] out = new int[nums.length];
        for (int i = 0; i < nums.length; i++) {
            int p = 1;
            for (int j = 0; j < nums.length; j++) if (j != i) p *= nums[j];
            out[i] = p;
        }
        return out;
    }

    /** 2. Prefix and suffix arrays. Time O(n), Space O(n). */
    public static int[] prefixSuffix(int[] nums) {
        int n = nums.length;
        int[] pre = new int[n], suf = new int[n], out = new int[n];
        pre[0] = 1;
        for (int i = 1; i < n; i++) pre[i] = pre[i - 1] * nums[i - 1];
        suf[n - 1] = 1;
        for (int i = n - 2; i >= 0; i--) suf[i] = suf[i + 1] * nums[i + 1];
        for (int i = 0; i < n; i++) out[i] = pre[i] * suf[i];
        return out;
    }

    /** 3. Optimal: write prefixes into the output, then multiply by a running suffix. Time O(n), Space O(1) extra. */
    public static int[] productExceptSelf(int[] nums) {
        int n = nums.length;
        int[] out = new int[n];
        out[0] = 1;
        for (int i = 1; i < n; i++) out[i] = out[i - 1] * nums[i - 1];   // out[i] = product left of i
        int suffix = 1;
        for (int i = n - 1; i >= 0; i--) {
            out[i] *= suffix;                                            // times product right of i
            suffix *= nums[i];
        }
        return out;
    }

    public static void main(String[] args) {
        int[][] in = {{1, 2, 3, 4}, {-1, 1, 0, -3, 3}, {2, 3}, {0, 0, 5}};
        int[][] want = {{24, 12, 8, 6}, {0, 0, 9, 0, 0}, {3, 2}, {0, 0, 0}};
        for (int i = 0; i < in.length; i++) {
            check(bruteForce(in[i]), want[i]);
            check(prefixSuffix(in[i]), want[i]);
            check(productExceptSelf(in[i]), want[i]);
        }
        System.out.println("P0238_ProductOfArrayExceptSelf: all tests passed");
    }

    private static void check(int[] got, int[] want) {
        if (!Arrays.equals(got, want)) throw new AssertionError("got " + Arrays.toString(got) + ", want " + Arrays.toString(want));
    }
}
