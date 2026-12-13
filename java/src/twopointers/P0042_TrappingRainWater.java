package twopointers;

/**
 * 42. Trapping Rain Water (Hard)
 * https://leetcode.com/problems/trapping-rain-water/
 *
 * Given n non-negative integers representing an elevation map where the width of each bar is 1,
 * compute how much water it can trap after raining.
 *
 * Example 1: height = [0,1,0,2,1,0,1,3,2,1,2,1] -> 6
 * Example 2: height = [4,2,0,3,2,5]             -> 9
 *
 * Constraints: n == height.length, 1 <= n <= 2 * 10^4, 0 <= height[i] <= 10^5
 *
 * Key fact: water above bar i = min(tallest bar on its left, tallest bar on its right) - height[i].
 * Pattern: two pointers (also solvable with prefix max arrays or a monotonic stack).
 */
public class P0042_TrappingRainWater {

    /** 1. Brute force: for every bar, scan left and right for the max. Time O(n^2), Space O(1). */
    public static int bruteForce(int[] height) {
        int total = 0;
        for (int i = 0; i < height.length; i++) {
            int leftMax = 0, rightMax = 0;
            for (int l = 0; l <= i; l++) leftMax = Math.max(leftMax, height[l]);
            for (int r = i; r < height.length; r++) rightMax = Math.max(rightMax, height[r]);
            total += Math.min(leftMax, rightMax) - height[i];
        }
        return total;
    }

    /** 2. Prefix / suffix max arrays: precompute both maxima once. Time O(n), Space O(n). */
    public static int prefixMax(int[] height) {
        int n = height.length;
        int[] left = new int[n], right = new int[n];
        for (int i = 0; i < n; i++) left[i] = Math.max(i > 0 ? left[i - 1] : 0, height[i]);
        for (int i = n - 1; i >= 0; i--) right[i] = Math.max(i < n - 1 ? right[i + 1] : 0, height[i]);
        int total = 0;
        for (int i = 0; i < n; i++) total += Math.min(left[i], right[i]) - height[i];
        return total;
    }

    /** 3. Monotonic stack: fill water layer by layer between a bar and the next taller bar. Time O(n), Space O(n). */
    public static int stack(int[] height) {
        java.util.ArrayDeque<Integer> st = new java.util.ArrayDeque<>();
        int total = 0;
        for (int i = 0; i < height.length; i++) {
            while (!st.isEmpty() && height[i] > height[st.peek()]) {
                int bottom = st.pop();
                if (st.isEmpty()) break;
                int left = st.peek();
                int h = Math.min(height[left], height[i]) - height[bottom];
                total += h * (i - left - 1);
            }
            st.push(i);
        }
        return total;
    }

    /**
     * 4. Optimal: two pointers. Time O(n), Space O(1).
     * If leftMax < rightMax, the water at `left` is decided by leftMax: there is something at least
     * rightMax tall on the right, so the right side is not the limit. Symmetric for the right side.
     */
    public static int trap(int[] height) {
        int left = 0, right = height.length - 1;
        int leftMax = 0, rightMax = 0, total = 0;
        while (left < right) {
            leftMax = Math.max(leftMax, height[left]);
            rightMax = Math.max(rightMax, height[right]);
            if (leftMax < rightMax) {
                total += leftMax - height[left];
                left++;
            } else {
                total += rightMax - height[right];
                right--;
            }
        }
        return total;
    }

    public static void main(String[] args) {
        int[][] in = {{0, 1, 0, 2, 1, 0, 1, 3, 2, 1, 2, 1}, {4, 2, 0, 3, 2, 5}, {1}, {3, 0, 3}, {5, 4, 3, 2, 1}, {2, 0, 2, 0, 4, 1, 3}};
        int[] want = {6, 9, 0, 3, 0, 6};
        for (int i = 0; i < in.length; i++) {
            if (bruteForce(in[i]) != want[i]) throw new AssertionError("brute " + i);
            if (prefixMax(in[i]) != want[i]) throw new AssertionError("prefix " + i);
            if (stack(in[i]) != want[i]) throw new AssertionError("stack " + i);
            if (trap(in[i]) != want[i]) throw new AssertionError("optimal " + i);
        }
        System.out.println("P0042_TrappingRainWater: all tests passed");
    }
}
